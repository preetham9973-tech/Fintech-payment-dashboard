import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Sidebar from "./Components/Sidebar";
import Login from "./Components/Login";
import Signup from "./Components/Signup";

// pages
import Dashboard from "./Pages/Dashboard";
import Transactions from "./Pages/Transactions";
import Beneficiaries from "./Pages/Beneficiaries";
import SendMoney from "./Pages/Sendmoney";
import Reports from "./Pages/Reports";
import Analytics from "./Pages/Analytics";
import Settings from "./Pages/Settings"

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">

        <Sidebar />

        <div className="flex-1 min-w-0 flex flex-col">

          <Navbar />

          <main className="flex-1 p-4 md:p-8 overflow-x-hidden">

            <Routes>
              <Route path="/" element={<Navigate to="/Dashboard" replace />} />

              <Route path="/Dashboard" element={<Dashboard />} />
              <Route path="/Transactions" element={<Transactions />} />
              <Route path="/Beneficiaries" element={<Beneficiaries />} />
              <Route path="/Reports" element={<Reports />} />
              <Route path="/Sendmoney" element={<SendMoney />} />
              <Route path="/Settings" element={<Settings />} />
              <Route path="/Analytics" element={<Analytics />} />
              <Route path="/Login" element={<Login />} />
              <Route path="/Signup" element={<Signup />} /> 


              <Route path="*" element={<h1>404 - Page Not Found</h1>} />
            </Routes>

          </main>

        </div>

      </div>
    </BrowserRouter>
  );
}

export default App;
