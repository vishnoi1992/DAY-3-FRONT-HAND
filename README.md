# MNIST CNN Frontend

Frontend for the FastAPI MNIST CNN model deployed on Render.

Backend:
https://utu-fdp-day-3.onrender.com/

## Files

- index.html - user interface
- style.css - styling
- script.js - API communication and prediction logic

## Run locally

You can open index.html directly in a browser, but using a local web server is recommended.

For Python:

```bash
python -m http.server 5500
```

Then open:

http://localhost:5500

## IMPORTANT: Check your FastAPI endpoint

The JavaScript currently uses:

```javascript
const PREDICT_ENDPOINT = "/predict";
```

If your FastAPI endpoint is different, change it in `script.js`.

Also, the frontend currently sends the uploaded image as:

```javascript
formData.append("file", selectedFile);
```

Therefore your FastAPI endpoint should normally look similar to:

```python
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    ...
```

If your parameter is named something else, for example `image`, change:

```javascript
formData.append("file", selectedFile);
```

to:

```javascript
formData.append("image", selectedFile);
```

## CORS

Your FastAPI application must allow requests from the frontend.

For a simple public deployment:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

After changing FastAPI, redeploy it on Render.

## Expected response

The frontend supports responses such as:

```json
{
  "prediction": 7,
  "confidence": 0.98
}
```

It also recognizes common alternative field names such as:

- predicted_digit
- digit
- class
- label
- probability
- score
