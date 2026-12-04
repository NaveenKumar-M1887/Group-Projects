
import Dashboard from '../src/pages/Dashboard'

import Login from '../src/pages/Login'
import Projects from '../src/pages/Projects'
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Register from './pages/Register'
import AdminLayout from './pages/Admin/AdminLayout'
import AdminDashboard from './pages/Admin/admindashboard'
import AdminSettings from './pages/Admin/settings'
import UserDetails from './pages/Admin/userdetails'
function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path ="/" element={<Login/>}/>
      <Route path ="/Login" element={<Login/>}/>
      <Route path ="/Projects" element={<Projects/>}/>
      <Route path ="/Dashboard" element={<Dashboard/>}/>
      <Route path ="/Register" element={<Register/>}/>
      <Route path="/Admin" element={<AdminLayout />}>
      <Route path="admindashboard" element={<AdminDashboard />} />
      <Route path="settings" element={<AdminSettings />} />
      <Route path="userdetails" element={<UserDetails />} />
      </Route>
    </Routes>
    </BrowserRouter>
  )
}
export default App
