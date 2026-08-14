// ============================================================
// MNIST CNN FRONTEND
// FastAPI backend deployed on Render
// ============================================================

const API_BASE_URL = "https://utu-fdp-day-3.onrender.com";

// IMPORTANT:
// Change this if your FastAPI endpoint is different.
// Common examples: /predict, /predict/, /upload
const PREDICT_ENDPOINT = "/predict";

const imageInput = document.getElementById("imageInput");
const previewCanvas = document.getElementById("previewCanvas");
const predictButton = document.getElementById("predictButton");
const fileName = document.getElementById("fileName");
const predictionElement = document.getElementById("prediction");
const confidenceElement = document.getElementById("confidence");
const statusElement = document.getElementById("status");

const ctx = previewCanvas.getContext("2d");

let selectedFile = null;

function resetCanvas() {
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
}

resetCanvas();

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) {
    selectedFile = null;
    predictButton.disabled = true;
    fileName.textContent = "No image selected";
    statusElement.textContent = "Select an image to begin.";
    return;
  }

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file.");
    imageInput.value = "";
    return;
  }

  selectedFile = file;
  fileName.textContent = file.name;
  predictButton.disabled = false;
  statusElement.textContent = "Image ready. Click Predict Digit.";

  const reader = new FileReader();

  reader.onload = function(event) {
    const img = new Image();

    img.onload = function() {
      resetCanvas();

      // Preserve aspect ratio while fitting the preview canvas.
      const scale = Math.min(
        previewCanvas.width / img.width,
        previewCanvas.height / img.height
      );

      const width = img.width * scale;
      const height = img.height * scale;

      const x = (previewCanvas.width - width) / 2;
      const y = (previewCanvas.height - height) / 2;

      ctx.drawImage(img, x, y, width, height);
    };

    img.src = event.target.result;
  };

  reader.readAsDataURL(file);
});

predictButton.addEventListener("click", predictDigit);

async function predictDigit() {
  if (!selectedFile) {
    alert("Please select an image first.");
    return;
  }

  predictButton.disabled = true;
  predictButton.textContent = "Predicting...";
  statusElement.textContent = "Sending image to FastAPI...";
  predictionElement.textContent = "—";
  confidenceElement.textContent = "Confidence: —";

  const formData = new FormData();

  // IMPORTANT:
  // This field name must match your FastAPI parameter.
  // Example:
  // async def predict(file: UploadFile = File(...))
  formData.append("file", selectedFile);

  try {
    const response = await fetch(
      API_BASE_URL + PREDICT_ENDPOINT,
      {
        method: "POST",
        body: formData
      }
    );

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        "Server returned a non-JSON response. HTTP " + response.status
      );
    }

    if (!response.ok) {
      throw new Error(
        data.detail ||
        data.message ||
        "API request failed with HTTP " + response.status
      );
    }

    displayResult(data);

  } catch (error) {
    console.error(error);

    statusElement.textContent =
      "Error: " + error.message;

    predictionElement.textContent = "!";
    confidenceElement.textContent = "Prediction failed";

  } finally {
    predictButton.disabled = false;
    predictButton.textContent = "Predict Digit";
  }
}

function displayResult(data) {
  // Supports several common FastAPI response formats.

  const predictedDigit =
    data.prediction ??
    data.predicted_digit ??
    data.digit ??
    data.class ??
    data.label;

  let confidence =
    data.confidence ??
    data.probability ??
    data.score;

  if (predictedDigit === undefined) {
    throw new Error(
      "API response received, but no prediction field was found. " +
      "Check displayResult() in script.js."
    );
  }

  predictionElement.textContent = predictedDigit;

  if (confidence !== undefined) {
    let numericConfidence = Number(confidence);

    // Convert 0.98 to 98%.
    if (numericConfidence <= 1) {
      numericConfidence *= 100;
    }

    confidenceElement.textContent =
      "Confidence: " + numericConfidence.toFixed(2) + "%";
  } else {
    confidenceElement.textContent = "Confidence: Not provided";
  }

  statusElement.textContent = "Prediction completed successfully.";
}
