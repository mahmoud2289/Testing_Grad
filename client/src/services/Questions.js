export async function getExamQuestions(applicationId, token) {
    const url = `http://localhost:3000/application/quiz/${applicationId}`;
    
    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        return data; 
    } catch (error) {
        console.error('There was a problem with the fetch operation:', error);
        throw error;
    }
}
export async function EvaluateExam(applicationId, video, answers, token, violations = []) {
    
    // Create blob from video chunks
    const blob = new Blob(video, { type: 'video/mp4' });
    
    // Validate blob size
    if (blob.size === 0) {
        console.error("Video blob is empty!");
        throw new Error("Video recording is empty");
    }
    console.log("i have reached the fetch of the Evaluate ");
    const formData = new FormData();
    formData.append('mcq', JSON.stringify(answers.mcq));
    formData.append('open', JSON.stringify(answers.open));
    formData.append('violations', JSON.stringify(violations));
    formData.append('file', blob, 'exam-recording.mp4');
    try {
        const response = await fetch(`http://localhost:3000/application/quiz/evaluate/${applicationId}`, {
            method: "POST",
            headers: {
                'Authorization': `${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error("Server error response:", errorText);
            throw new Error(`Server responded with ${response.status}: ${errorText}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error submitting exam:", error);
        throw error;
    }
} 
export const getResults = async (token , applicationId)=>{
    const response = await fetch(`http://localhost:3000/application/quiz/result/${applicationId}`, {
        method: "GET",
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `${token}`
        }
    });
    const data = await response.json();
    return data;
};
