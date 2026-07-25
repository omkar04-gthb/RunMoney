# 💸 RunMoney

A modern personal finance tracker built with **React**, **Vite**, and **TypeScript**. Track your income and expenses, visualize spending patterns, manage budgets, and stay in control of your money — all from a beautiful, responsive interface.

---

## ✨ Features

- 📊 **Dashboard** — Overview of income, expenses, and balance at a glance
- 💰 **Transaction Management** — Add, edit, and delete income/expense records
- 🗂️ **Categories** — Organize transactions with custom categories and icons
- 📅 **Budget Tracking** — Set monthly budgets and track spending limits
- 📈 **Analytics & Charts** — Visual breakdown of spending over time
- 📤 **Export** — Export transaction data for offline use
- 🌙 **Dark Mode** — Sleek, modern dark UI
- 📱 **Mobile Responsive** — Optimized for all screen sizes

---

## 🛠️ Tech Stack

| Technology | Version |
|---|---|
| React | ^18.3.1 |
| TypeScript | ^5.6.3 |
| Vite | ^5.4.10 |
| Lucide React | ^0.460.0 |

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/RunMoney.git

# Navigate to the project
cd RunMoney

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## 📦 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | TypeScript type-check |

---

## 📁 Project Structure

```
RunMoney/
├── public/             # Static assets
├── src/
│   ├── components/     # Reusable UI components
│   │   ├── layout/     # Layout components (nav, headers)
│   │   └── ui/         # Generic UI elements
│   ├── context/        # React context providers
│   ├── pages/          # Page-level components
│   ├── services/       # Business logic & data services
│   ├── styles/         # Global CSS & design tokens
│   └── types/          # TypeScript type definitions
├── index.html
├── vite.config.ts
└── tsconfig.json
```

---

## 🔒 Security

No API keys or secrets are required to run this app. All data is stored locally in the browser.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
