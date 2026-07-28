import { Routes, Route} from "react-router-dom";

function Home() {
  return <h1>Home</h1>;
}
function Login() {
  return <h1>Login</h1>
}
function Dashboard() {
  return <h1>Dashboard</h1>
}

function App() {
  return (
   <Routes>
     <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={<Dashboard />} />
  </Routes>
  );
}

export default App;