import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv'
dotenv.config()

export async function saveAudioToLocalDisk() {
    try {
        // 1. Setup the folder
        const outputDir = path.join(process.cwd(), 'temp_audio');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir);
        }
        const inputData = [
            { "id": 1, "text": "Hello I am Hisham" },
            { "id": 2, "text": "Hello I am Abdelrahmanm" }
        ];
        console.log("Requesting audio from FastAPI via fetch...");

        // 2. Use native fetch
        const response = await fetch(process.env.TTS_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(inputData)
        });

        // 3. Check for HTTP errors (fetch doesn't do this automatically)
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        // 4. Parse the JSON body
        const audioList = await response.json();

        console.log(`Received ${audioList.length} files. Saving to ${outputDir}...`);

        // 5. Loop, Convert, and Save
        audioList.forEach((item) => {
            // Convert Base64 string -> Binary Buffer
            const audioBuffer = Buffer.from(item.audio_base64, 'base64');
            
            const fileName = `test_audio_${item.id}.wav`;
            const filePath = path.join(outputDir, fileName);

            fs.writeFileSync(filePath, audioBuffer);
            console.log(`Saved: ${fileName}`);
        });

        console.log("All files saved! Check your folder.");
        return { status: "Done", count: audioList.length };

    } catch (error) {
        console.error("Error saving files:", error);
    }
}


saveAudioToLocalDisk();