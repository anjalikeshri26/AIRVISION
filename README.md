# ✨ AIRVISION — Draw in the Air. Let AI See Your Imagination.

\<p align="center">   \<img src="[https://img.shields.io/badge/Project-AI%20%26%20Computer%20Vision-8A2BE2?style=for-the-badge](https://img.shields.io/badge/Project-AI%20%26%20Computer%20Vision-8A2BE2?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)" />   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge\&logo=node.js\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/License-MIT-blue?style=for-the-badge](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)" /> \</p>

\<p align="center">   \<b>A camera-powered AI experience that transforms gestures and drawings into intelligent digital interactions.\</b> \</p>

---

## 🌌 Overview

**AIRVISION** is an interactive AI-powered air-drawing application that bridges human gestures, computer vision, and generative AI.

Instead of using a traditional mouse or touchscreen, users can draw in the air using their hands. AIRVISION brings those gestures into a digital canvas and uses AI to interpret the resulting drawings.

From recognizing everyday objects and handwritten characters to understanding mathematical expressions and generating visual interpretations, AIRVISION explores a more natural way of interacting with technology.

**The idea is simple: Your hands become the input. Your imagination becomes the output.**

## ✨ Features

| Feature                  | Description                                                                   |
| ------------------------ | ----------------------------------------------------------------------------- |
| 🖐️ Air Drawing          | Draw through camera-based hand tracking.                                      |
| 🎨 Digital Canvas        | Convert hand movements into digital drawings.                                 |
| 🧠 AI Recognition        | Interpret drawings using a vision-enabled AI model.                           |
| 🔤 Character Recognition | Recognize drawn alphabets and numbers.                                        |
| 🔢 Math Recognition      | Interpret handwritten mathematical expressions and provide solutions.         |
| 🖼️ AI Image Generation  | Transform a sketch into an AI-generated visual using an image generation API. |
| ⚡ Real-time Interaction  | Connect drawing, recognition and visual feedback in one experience.           |

*Feature availability depends on the configured API providers and the current application implementation.*

## 🔄 How AIRVISION Works

```mermaid
flowchart TD
    A["🖐️ User Hand Gestures"] --> B["📷 Camera Input"]
    B --> C["🎨 Digital Drawing Canvas"]
    C --> D["🧠 AI Vision Recognition"]
    D --> E{"Recognition Mode"}
    E --> F["🔤 Object / Character Recognition"]
    E --> G["🔢 Mathematical Interpretation"]
    F --> H["✨ Recognition Result"]
    G --> H
    C --> I["🖼️ AI Image Generation"]
    I --> J["🌈 Generated Visual"]
    H --> K["Interactive Output"]
    J --> K
```

## 🛠️ Technology Stack

| Technology                 | Purpose                                         |
| -------------------------- | ----------------------------------------------- |
| HTML, CSS & JavaScript     | Frontend interface and interactions             |
| Node.js                    | Server-side runtime                             |
| Express.js                 | Backend API and static file serving             |
| Camera-based hand tracking | Gesture input                                   |
| Groq API                   | AI-powered drawing and mathematical recognition |
| OpenAI Image API           | AI image generation                             |
| Git & GitHub               | Version control and project hosting             |

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- Google Chrome or Microsoft Edge
- Internet connection
- API credentials for the AI features you want to use

### 1. Clone the Repository

```bash
git clone https://github.com/anjalikeshri26/AIRVISION.git
```

### 2. Navigate to the Project

```bash
cd AIRVISION
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Use `.env.example` as your reference and configure the required credentials:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_supported_vision_model

OPENAI_API_KEY=your_openai_api_key
IMAGE_MODEL=your_supported_image_model
```

- **Groq API:** Used for drawing recognition and mathematical interpretation.
- **OpenAI API:** Used for AI image generation.

You can obtain API credentials from:

- [Groq Console](https://console.groq.com/)
- [OpenAI Platform](https://platform.openai.com/api-keys)

Keep your API keys private. Never commit your `.env` file to GitHub.

### 5. Start the Application

```bash
npm start
```

### 6. Open AIRVISION

Visit:

```text
http://localhost:3000
```

For the best experience, use Chrome or Edge and allow camera access when requested.

## 📁 Project Structure

```text
AIRVISION/
│
├── public/              # Frontend application and static assets
│
├── server.js            # Express server and AI API endpoints
│
├── .env.example         # Environment variable template
│
├── .gitignore           # Git ignored files
│
├── package.json         # Project dependencies and scripts
│
├── package-lock.json    # Dependency lockfile
│
├── README.md            # Project documentation
│
└── LICENSE              # MIT License
```

## 🔐 Security & Privacy

- API credentials are configured through environment variables.
- The `.env` file should never be committed.
- Camera permissions are controlled by the browser.
- AI-powered features require external API requests.
- Review the privacy policies of the configured AI providers before submitting sensitive content.

## ⚙️ Troubleshooting

| Issue                        | Possible Solution                                       |
| ---------------------------- | ------------------------------------------------------- |
| Camera not working           | Check browser permissions and camera availability.      |
| AI recognition unavailable   | Verify `GROQ_API_KEY` and the configured vision model.  |
| Image generation unavailable | Verify `OPENAI_API_KEY` and image model availability.   |
| Model error                  | Configure a currently supported model in `.env`.        |
| Server not starting          | Check your Node.js version and run `npm install` again. |

## 🧠 Project Vision

AIRVISION explores the intersection of:

- Computer Vision
- Human-Computer Interaction (HCI)
- Artificial Intelligence
- Vision-Language Models
- Generative AI

The long-term vision is to make digital interaction more intuitive, creative and accessible by reducing dependence on traditional input devices.

## 🔮 Future Scope

Potential future improvements include:

- More advanced gesture recognition.
- Improved drawing accuracy and stabilization.
- Expanded mathematical expression support.
- Multilingual handwriting recognition.
- Voice-based interaction.
- Improved image generation and interpretation.
- Drawing history and project export.
- More AI model integrations.

## 🤝 Contributing

Contributions, suggestions and improvements are welcome!

1. Fork this repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

## 👩‍💻 Author

**Anjali Keshri**

B.Tech CSE (AI & ML) Student | AI/ML Enthusiast

- GitHub: [@anjalikeshri26](https://github.com/anjalikeshri26)
- LinkedIn: [Anjali Keshri](https://www.linkedin.com/in/anjali-keshri-14g122014/)

---

## 📜 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

\<p align="center">
&#x20; \<b>Built with curiosity, creativity and AI. ✨\</b>
&#x20; \<br/>
&#x20; \<i>Draw beyond the screen. Imagine beyond the ordinary.\</i>
\</p>
