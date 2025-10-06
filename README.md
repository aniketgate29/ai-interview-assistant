AI-Powered Interview Assistant
A React-based interview platform that provides an automated interview experience for candidates and a dashboard for interviewers to review candidate performance.

Live DEMO: https://ai-interview-assistant-tau-two.vercel.app/

🚀 Features
Interviewee Tab
Resume Upload: Support for txt, PDF and DOCX files

1.Smart Field Extraction: Automatically extracts Name, Email, and Phone from resumes

2.Missing Field Collection: Chatbot collects any missing information before starting interviews

3.Timed Interview Flow:

    1.Six(6) questions total (2 Easy → 2 Medium → 2 Hard)

    2.Automatic question progression with timers

    3.Real-time answer evaluation

    4.Progress Persistence: Resume interviews after page refresh


Interviewer Tab
    1.Candidate Dashboard: View all candidates ordered by score

    2.Detailed Analytics: Access complete chat history and AI-generated summaries

    3.Search & Sort: Filter and organize candidate data

    4.Performance Insights: Review question-level scores and feedback


🛠 Tech Stack
    1.Frontend: React with TypeScript

    2.State Management: Redux Toolkit with Redux Persist

    3.UI Library: Ant Design

    4.File Processing: PDF.js, Mammoth.js (for DOCX)

    5.Storage: IndexedDB (via redux-persist)

    6.Styling: CSS Modules / Ant Design


📦 Installation
Clone the repository

bash
git clone <repository-url>
cd interview-assistant
Install dependencies

bash
npm install
Start development server

bash
npm start
Build for production

bash
npm run build


🎯 Usage

For Candidates (Interviewee Tab)
    1.Upload your resume (PDF or DOCX)

    2.Complete any missing profile information if prompted

    3.Proceed through 6 timed technical questions

    4.Receive immediate AI feedback on answers

    5.View final score and summary

For Interviewers (Interviewer Tab)
    1.Access candidate dashboard with scores

    2.Click on any candidate to view detailed interview history

    3.Use search and sort to filter candidates

    4.Review AI-generated performance summaries


🔧 Configuration
Environment Variables
Create a .env file in the root directory:

env
REACT_APP_AI_API_KEY=your_ai_api_key
REACT_APP_AI_BASE_URL=your_ai_service_url


Timer Settings
    1.Easy Questions: 20 seconds

    2.Medium Questions: 60 seconds

    3.Hard Questions: 120 seconds


📁 Project Structure
INTERVIEW-ASSISTANT
src/
├── components/          
│   ├── InterviewChat.tsx    
│   ├── InfoCollection.tsx 
│   ├── DataBackup.tsx
│   ├── Layout.tsx
│   ├── ResumeUpload.tsx
│   └── WelcomBackModal.tsx 
├── pages/
│    ├── IntervieweeTab.tsx
│    └── InterviewerTab.tsx            
├── services/
│    ├── aiService.ts        
│    └── resumeParser.ts
├── store/
│    ├── canditateSlice.ts
│    ├── index.ts
│    └── interviewSlice.ts
├── types/
│    └── index.ts
├── App.css│
├── App.tsx
├── index.css
├── index.tsx
├── .env              
├──  package.json 
└──  README.md           

💾 Data Persistence
The application automatically saves:
    1.Interview progress and answers

    2.Candidate profiles and resumes

    3.Timer states and session data

    4.AI evaluations and scores

    5.Data persists across browser sessions using IndexedDB.


🎨 UI/UX Features
    1.Responsive Design: Works on desktop and mobile

    2.Real-time Chat Interface: Clean, modern chat UI

    3.Progress Indicators: Visual progress through interview stages

    4.Welcome Back Modal: Seamlessly resume interrupted sessions

    4.Error Handling: User-friendly error messages for invalid files


🔄 Interview Flow
1.Resume Upload & Validation

2.Profile Completion (if needed)

3.Technical Interview:

    1. 2 Easy Questions (20s each)

    2. 2 Medium Questions (60s each)

    3. 2 Hard Questions (120s each)

4.AI Evaluation & Scoring

5.Summary Generation


🚨 Error Handling
1.Invalid file type validation

2.Resume parsing errors

3.Network connectivity issues

4.Session restoration failures

5.Timer synchronization


📝 API Integration
1.The app integrates with AI services for:

2.Resume text extraction

3.Dynamic question generation

4.Answer evaluation and scoring

5.Candidate summary generation


🔮 Future Enhancements
1.Multi-role interview support

2.Advanced analytics and reporting

3.Video interview capabilities

4.Collaborative interviewer notes

4.Export functionality for results


🤝 Contributing
1.Fork the repository

2.Create a feature branch

3.Commit your changes

4.Push to the branch

4.Create a Pull Request


📄 License
This project is licensed under the MIT License.


🆘 Support
1.For issues and questions:

2.Check the browser console for errors

3.Verify file upload requirements

4.Ensure stable internet connection for AI services

5.Clear browser storage if experiencing persistence issues

6.Built with React, Redux, and Ant Design
