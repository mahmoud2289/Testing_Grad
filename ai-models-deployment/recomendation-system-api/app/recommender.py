# app/recommender.py
import os
import random
import torch
import torch.nn.functional as F
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel
import numpy as np

# Config via env (fallbacks to previous values)
MODEL_ID = os.environ.get("MODEL_ID", "lwolfrum2/careerbert-jg")
MODEL_PATH = os.environ.get("MODEL_PATH", "/app/models/improved_hybrid_v100.pt")
DEVICE = torch.device("cuda" if torch.cuda.is_available() and os.environ.get("USE_CUDA","1")=="1" else "cpu")

class RegularizedNeuMF(nn.Module):
    def __init__(self, num_users, num_jobs, emb_dim=96):
        super().__init__()
        self.emb_dim = emb_dim
        self.user_emb_gmf = nn.Embedding(num_users, emb_dim)
        self.job_emb_gmf = nn.Embedding(num_jobs, emb_dim)
        self.user_emb_mlp = nn.Embedding(num_users, emb_dim)
        self.job_emb_mlp = nn.Embedding(num_jobs, emb_dim)

        self.mlp_layers = nn.ModuleList()
        in_dim = emb_dim * 2
        for h in [256, 128, 64]:
            self.mlp_layers.append(nn.Sequential(
                nn.Linear(in_dim, h), nn.ReLU(), nn.Dropout(0.25), nn.LayerNorm(h)
            ))
            in_dim = h

        self.final = nn.Sequential(
            nn.Linear(emb_dim + 64, 128), nn.ReLU(),
            nn.Linear(128, 64), nn.ReLU(),
            nn.Linear(64, 1)
        )

    def forward_with_vectors(self, u_vec, j_vec):
        gmf_u = u_vec[:, :self.emb_dim]
        mlp_u = u_vec[:, self.emb_dim:]
        gmf_j = j_vec[:, :self.emb_dim]
        mlp_j = j_vec[:, self.emb_dim:]

        gmf_out = gmf_u * gmf_j

        mlp_input = torch.cat([mlp_u, mlp_j], dim=1)
        x = mlp_input
        for layer in self.mlp_layers: x = layer(x)

        combined = torch.cat([gmf_out, x], dim=1)
        return self.final(combined)

class ContentEncoder(nn.Module):
    def __init__(self, bert_dim=768, content_dim=64):
        super().__init__()
        self.encoder = nn.Sequential(nn.Linear(bert_dim, content_dim), nn.ReLU(), nn.LayerNorm(content_dim))

    def forward(self, content_emb):
        return self.encoder(content_emb)

class AdvancedHybridRecommender(nn.Module):
    def __init__(self, neumf_model, bert_dim=768, content_dim=64):
        super().__init__()
        self.neumf = neumf_model
        self.user_content_encoder = ContentEncoder(bert_dim, content_dim)
        self.job_content_encoder = ContentEncoder(bert_dim, content_dim)
        self.content_interaction = nn.Sequential(nn.Linear(content_dim*2, 32), nn.ReLU())
        self.final_predictor = nn.Sequential(nn.Linear(33, 64), nn.ReLU(), nn.Linear(64, 1))

    def forward_vectors(self, u_vec, j_vec, raw_cv_emb, raw_job_emb):
        collab_score = self.neumf.forward_with_vectors(u_vec, j_vec)
        u_content = self.user_content_encoder(raw_cv_emb)
        j_content = self.job_content_encoder(raw_job_emb)
        content_cat = torch.cat([u_content, j_content], dim=1)
        content_vec = self.content_interaction(content_cat)
        # collab_score shape -> (batch, 1) ; content_vec -> (batch, 32)
        hybrid_input = torch.cat([collab_score, content_vec], dim=1)
        final_logit = self.final_predictor(hybrid_input)
        return final_logit

class RealTimeSystem:
    def __init__(self, model_path=None, model_id=None, device=None):
        self.device = device if device is not None else DEVICE
        self.model_path = model_path or MODEL_PATH
        self.model_id = model_id or MODEL_ID

        # Try loading checkpoint; if missing, start with random weights but warn
        checkpoint = None
        if os.path.exists(self.model_path):
            checkpoint = torch.load(self.model_path, map_location=self.device)
        else:
            # graceful fallback: set checkpoint to None (model will have random weights)
            checkpoint = None

        num_users = len(checkpoint.get('user_to_idx', range(1000))) if checkpoint else 1000
        num_jobs = len(checkpoint.get('job_to_idx', range(1000))) if checkpoint else 1000

        neumf = RegularizedNeuMF(num_users, num_jobs)
        self.model = AdvancedHybridRecommender(neumf, content_dim=64)
        if checkpoint and 'hybrid_state' in checkpoint:
            try:
                self.model.load_state_dict(checkpoint['hybrid_state'], strict=False)
            except Exception:
                pass
        self.model.to(self.device)
        self.model.eval()

        # Load tokenizer & BERT model (may be heavy)
        self.tokenizer = AutoTokenizer.from_pretrained(self.model_id)
        self.bert = AutoModel.from_pretrained(self.model_id)
        self.bert.to(self.device)
        self.bert.eval()

        # state
        self.jobs = []
        self.user = None

    def _emb(self, text):
        if isinstance(text, list): text = " ".join(text)
        tokens = self.tokenizer([text], padding=True, truncation=True, max_length=128, return_tensors="pt").to(self.device)
        with torch.no_grad():
            return self.bert(**tokens).last_hidden_state[:, 0, :]

    def post_job(self, title, desc):
        emb = self._emb(f"{title}. {desc}")
        with torch.no_grad():
            vec = emb[:, :192]
            vec = F.normalize(vec, p=2, dim=1)
        self.jobs.append({"title": title, "vec": vec, "emb": emb})

    def parse_json_cv(self, cv_json):
        parts = [f"Candidate: {cv_json.get('contact_info', {}).get('name', 'Candidate')}."]
        if "skills" in cv_json.get("sections", {}):
            for item in cv_json["sections"]["skills"]:
                if "parsed_skills" in item:
                    parts.append("SKILLS: " + ", ".join(item["parsed_skills"]) + ".")
        if "experience" in cv_json.get("sections", {}):
            parts.append("EXPERIENCE:")
            for exp in cv_json["sections"]["experience"]:
                title = exp.get("title", "")
                resps = " ".join(exp.get("responsibilities", [])[:3])
                parts.append(f"{title}: {resps}.")
        return " ".join(parts)

    def create_user_from_cv(self, cv_data):
        if isinstance(cv_data, dict):
            cv_text = self.parse_json_cv(cv_data)
        else:
            cv_text = cv_data
        cv_emb = self._emb(cv_text)
        u_vec = torch.zeros(1, 192, device=self.device, requires_grad=True)
        self.user = {"cv": cv_emb, "vec": u_vec, "history": []}

    def recommend(self, top_k=10):
        if not self.user: return []
        res = []
        u = self.user
        w_nn, w_bert = (0.5, 0.5) if len(u['history'])>0 else (0.1, 0.9)
        for job in self.jobs:
            with torch.no_grad():
                logit = self.model.forward_vectors(u['vec'], job['vec'], u['cv'], job['emb'])
                nn_score = torch.sigmoid(logit).item()
                bert_sim = F.cosine_similarity(u['cv'], job['emb'], dim=1).item()
                final_score = (w_nn * nn_score) + (w_bert * bert_sim)
            res.append({"title": job['title'], "score": float(final_score)})
        res = sorted(res, key=lambda x: x["score"], reverse=True)[:top_k]
        return res

    def interact(self, job_title):
        if not self.user: return {"status":"no_user"}
        target = next((j for j in self.jobs if j['title']==job_title), None)
        if not target: return {"status":"not_found"}
        self.user['history'].append(job_title)
        if not self.user['vec'].requires_grad:
            self.user['vec'] = self.user['vec'].clone().detach().requires_grad_(True)
        unclicked = []
        with torch.no_grad():
            for job in self.jobs:
                if job['title'] != job_title:
                    sim = F.cosine_similarity(self.user['cv'], job['emb']).item()
                    if sim < 0.6: unclicked.append(job)
        negative = random.choice(unclicked) if unclicked else None
        opt = torch.optim.Adam([self.user['vec']], lr=0.05)
        for _ in range(40):
            opt.zero_grad()
            pos_logit = self.model.forward_vectors(self.user['vec'], target['vec'], self.user['cv'], target['emb'])
            if negative:
                neg_logit = self.model.forward_vectors(self.user['vec'], negative['vec'], self.user['cv'], negative['emb'])
                loss = torch.clamp(neg_logit - pos_logit + 0.5, min=0)
            else:
                loss = F.binary_cross_entropy_with_logits(pos_logit, torch.ones(1,1,device=self.device))
            loss.backward()
            opt.step()
            with torch.no_grad():
                self.user['vec'].data = F.normalize(self.user['vec'].data, p=2, dim=1)
        return {"status":"ok"}
