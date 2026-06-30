const API_URL = "http://localhost:8000/analyze";

document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const fileInput = document.getElementById('resume');
    const jobDescInput = document.getElementById('jobDesc');
    const submitBtn = document.getElementById('submitBtn');
    const loading = document.getElementById('loading');
    const resultsDiv = document.getElementById('results');

    if (!fileInput.files[0]) return alert("Please select a file.");

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);
    formData.append("job_description", jobDescInput.value);

    // UI Loading State
    submitBtn.disabled = true;
    loading.classList.remove('hidden');
    resultsDiv.classList.add('hidden');

    try {
        console.log("Sending request to:", API_URL);
        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
            // Note: Android browser me content-type header FormData ke sath manually nahi lagate, browser khud set karta hai.
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Server responded with ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        renderResults(data);
    } catch (error) {
        // Yahan hume exact error dikhega
        console.error("Full Error:", error);
        alert("Asli Error: " + error.message);
    } finally {
        submitBtn.disabled = false;
        loading.classList.add('hidden');
    }
});

function renderResults(data) {
    document.getElementById('results').classList.remove('hidden');
    document.getElementById('atsScore').innerText = `${data.ats_score}/100`;
    document.getElementById('overallFeedback').innerText = data.feedback;

    const missingSkillsList = document.getElementById('missingSkills');
    missingSkillsList.innerHTML = "";
    data.missing_skills.forEach(skill => {
        const li = document.createElement('li');
        li.innerText = skill;
        missingSkillsList.appendChild(li);
    });

    const improvementsList = document.getElementById('improvements');
    improvementsList.innerHTML = "";
    data.improvements.forEach(item => {
        const li = document.createElement('li');
        li.innerText = item;
        improvementsList.appendChild(li);
    });
}

document.getElementById('downloadBtn').addEventListener('click', () => {
    window.print();
});
