import {Routes, Route, Navigate} from 'react-router-dom';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Register from './pages/Register';
import InsightsPage from './pages/InsightsPage';

function App() {
  return (
    <>
      <Routes>
        <Route path='/' element={<ProtectedRoutes><HomePage/></ProtectedRoutes>} />
        <Route path='/insights' element={<ProtectedRoutes><InsightsPage/></ProtectedRoutes>} />
        <Route path='/login' element={<Login/>} />
        <Route path='/register' element={<Register/>} />
      </Routes>
    </>
  );
}

export function ProtectedRoutes(props){
  if(localStorage.getItem('token')){
    return props.children;
  }
  else{
    return <Navigate to='/login'/>
  }
}

export default App;
