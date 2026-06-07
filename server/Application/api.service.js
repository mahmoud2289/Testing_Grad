import { GoogleGenerativeAI } from "@google/generative-ai";


export async function cleanParsedResume(parsedResume) {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash-lite",
        // This config forces the model to ALWAYS return valid JSON
        generationConfig: { responseMimeType: "application/json" }
    });
    // We inject the raw data directly into your custom prompt
    const prompt = `You are a resume data cleaning expert. Given this raw parsed resume data, clean and structure it into a professional format.

    Raw Resume Data:
    ${JSON.stringify(parsedResume, null, 2)}

    Please restructure this into a clean JSON format with the EXACT structure below: 

    {
    "summary": "Professional summary (clean and concise sentences)",
    "education": [
        {
        "degree": "Degree name (e.g., Bachelor of Science)",
        "field": "Field of study (e.g., Computer Science)",
        "institution": "University/College name (extract if available)",
        "gpa": "GPA if available (e.g., 3.7/4.0)"
        }
    ],
    "experience": [
        {
        "title": "Job/Course/Training title (clean and professional)",
        "responsibilities": [
            "Clean, concise responsibility 1",
            "Clean, concise responsibility 2"
        ]
        }
    ],
    "skills": {
        "technicalSkills": ["skill1", "skill2", "skill3", ...],
        "softSkills": ["skill1", "skill2", "skill3", ...]
    },
    "projects": [
        {
        "name":  "Project name/title",
        "description": "Complete description including all text after the project name until the end of that project entry"
        }
    ]
    }

    CRITICAL RULES:  

    1. **Summary**:  Extract from 'summary' field, make it clean and professional
    2. **Education**:  Extract ONLY:   degree, field, institution, gpa (NO graduation_year, NO honors)
    3. **Experience**: Extract ONLY:  title, responsibilities (NO company, NO duration)
    4. **Skills**: Split into technical_skills and soft_skills arrays
    5. **Projects**: Extract name and complete description (NO separate technologies field)
    6. **DO NOT include certifications section**
    7. Remove all bullet points, extra spaces, merge fragmented entries
    8. Return ONLY valid JSON, no markdown, no explanations

    Return ONLY the cleaned JSON: `;

    const result = await model.generateContent(prompt);
        const response = result.response;
        console.log(response)
        const text = response.text();

        // Parse and return the JSON
        return JSON.parse(text);
}
