🔗 SpendLens – Expense Management Web Application

SpendLens is a modern web-based expense management application designed to help users track, organize, and understand their spending. It provides a centralized interface for recording expenses, monitoring financial activity, managing categories, and gaining useful insights into spending patterns.

🚀 Features

- Expense Management – Add, edit, delete, and manage daily expenses.
- Expense Categorization – Organize transactions into meaningful spending categories.
- Dashboard – View key financial information and spending summaries at a glance.
- Spending Insights – Analyze expenses and identify spending patterns.
- Transaction Tracking – Maintain a structured record of financial transactions.
- Responsive UI – Optimized for desktop and mobile screen sizes.
- Firebase Integration – Uses Firebase services for application data and backend functionality.
- Secure Data Access – Firestore security rules help control access to application data.

🛠️ Tech Stack

Frontend

- React
- TypeScript
- Vite
- HTML5
- CSS3

Backend & Database

- Firebase
- Cloud Firestore

Development Tools

- Git
- GitHub
- Vercel

📂 Project Structure

SpendLens/
├── src/
│   ├── components/
│   ├── ...
│   └── App.tsx
├── firebase-applet-config.json
├── firestore.rules
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .gitignore

⚙️ Getting Started

Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

1. Clone the Repository

git clone https://github.com/Aman130901/SpendLens-Expense-Management-web-Application-.git

2. Navigate to the Project

cd SpendLens-Expense-Management-web-Application-

3. Install Dependencies

npm install

4. Start the Development Server

npm run dev

The application will be available at the local URL displayed by Vite, usually:

http://localhost:5173

🏗️ Build for Production

Create an optimized production build:

npm run build

To preview the production build locally:

npm run preview

🔥 Firebase Configuration

SpendLens uses Firebase for application backend services and Firestore for data storage.

Before deploying your own instance, make sure your Firebase project is correctly configured and that the required Firestore security rules are applied.

«Security Note: Never commit Firebase service-account private keys, passwords, or other sensitive credentials to GitHub.»

☁️ Deployment

The application can be deployed easily using Vercel.

Deploy with Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Select Vite as the framework preset.
4. Use the following build settings:

Build Command: npm run build
Output Directory: dist
Install Command: npm install

5. Configure any required environment variables.
6. Click Deploy.

📊 Use Cases

SpendLens can be used by:

- Students tracking personal expenses
- Individuals monitoring monthly spending
- Users organizing transactions by category
- Anyone looking for a simple expense-tracking dashboard

🔮 Future Improvements

Potential future enhancements include:

- Monthly and yearly budget management
- Advanced financial analytics
- Expense charts and visual reports
- CSV/PDF transaction export
- Recurring expense support
- Budget notifications and alerts
- Authentication and multi-user support
- Improved financial forecasting

🤝 Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch:

git checkout -b feature/your-feature

3. Commit your changes:

git commit -m "Add your feature"

4. Push the branch:

git push origin feature/your-feature

5. Open a Pull Request.

📄 License

This project is intended for educational and portfolio purposes.

👨‍💻 Author

Aman Sonkar

B.Tech Computer Engineering

---

⭐ If you find this project useful, consider giving the repository a star!
