# CareerTrack – Job Application & Interview Management System

A full-stack web application designed to help job seekers organize job applications, manage company information, schedule interviews, and track application progress in one place.

*Track applications. Manage opportunities. Prepare for success.*

## Features

### User Authentication
- User registration and login
- Secure password hashing
- JWT-based authentication
- Forgot password functionality
- Email-based password reset with expiring reset links

### Dashboard
- Overview of job application statistics
- Application status visualization
- Job type analytics
- Application tracking

### Application Management
- Add, edit, delete, and search job applications
- Track application status
- Record application dates and notes
- Follow-up date tracking
- Mark applications as followed up

### Company Management
- Add, edit, and delete company information
- Store company websites and locations

### Interview Management
- Schedule interviews
- Record interview dates, locations, and notes
- Manage interview information

### User Interface
- Modern SaaS-inspired design
- Light and dark themes
- Responsive layout

## Technologies Used

### Frontend
- React
- Vite
- JavaScript
- CSS
- React Router
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- MySQL
- JSON Web Tokens (JWT)
- bcryptjs
- Nodemailer

### Database
- MySQL
- MySQL Workbench

## Project Structure

text
CareerTrack/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── package.json
│
├── database/
│   └── careertrack_db.sql
│
├── .gitignore
└── README.md


## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MySQL Server
- MySQL Workbench
- Git

### 1. Clone the repository

bash
git clone YOUR_GITHUB_REPOSITORY_URL


bash
cd CareerTrack


### 2. Set up the database

1. Open MySQL Workbench.
2. Connect to your MySQL server.
3. Open the file database/careertrack_db.sql.
4. Execute the SQL script.
5. Confirm that the careertrack_db database and its tables have been created.

### 3. Configure the backend

Navigate to the backend folder:

bash
cd backend


Install dependencies:

bash
npm install


Create a .env file using the environment variables required by the backend.

Configure your database credentials, JWT secret, email settings, and frontend URL.

*Never share or upload your actual .env file.*

### 4. Start the backend

bash
npm run dev


The backend runs on:

text
http://localhost:5000


### 5. Set up the frontend

Open another terminal and navigate to the frontend folder:

bash
cd frontend


Install dependencies:

bash
npm install


Start the frontend:

bash
npm run dev


Open the local URL displayed in your terminal, usually:

text
http://localhost:5173


## Screenshots

Screenshots of the application will be added here.

## Future Improvements

- Additional application analytics
- Enhanced notification features
- Further user experience improvements

## Author

Software Engineering Student

## License

This project is available for educational and portfolio purposes.
