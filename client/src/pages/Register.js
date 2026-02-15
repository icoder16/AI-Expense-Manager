import {useEffect, useState} from 'react'
import { Form, Input } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Spinner from '../components/Spinner'
import { toast } from 'react-toastify'
import '../styles/register.css'

const Register = () => {

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      const res = await axios.post('/users/register', values);
      if (res.data.success) {
        toast.success("Successfully registered");
        navigate('/login');
      } else {
        toast.error("Registration failed");
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally{
      setLoading(false);
    }
  };

  // prevent if user has already logged in
  useEffect(() => {
    if(localStorage.getItem('token')){
      navigate('/');
    }
  }, [navigate]);

  return (
    <div className='register-page'>
      {loading && <Spinner/>}
      
      <div className="register-decoration">
        <div className="decoration-circle-1"></div>
        <div className="decoration-circle-2"></div>
      </div>
      
      <div className="register-container">
        <div className="register-card">
          <div className="register-header">
            <h1 className='register-title'>Create Account</h1>
            <p className='register-subtitle'>Join us and start your journey</p>
          </div>
          
          <Form layout='vertical' onFinish={submitHandler} className="register-form">
            <Form.Item 
              label='Full Name' 
              name='name' 
              rules={[{ required: true, message: 'Please enter your name' }]}
            >
              <Input 
                placeholder="Enter your full name" 
                size="large"
              />
            </Form.Item>
            
            <Form.Item 
              label='Email Address' 
              name='email' 
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' }
              ]}
            >
              <Input 
                placeholder="your.email@example.com" 
                type='email' 
                size="large"
              />
            </Form.Item>
            
            <Form.Item 
              label='Password' 
              name='password' 
              rules={[
                { required: true, message: 'Please enter your password' },
                { min: 6, message: 'Password must be at least 6 characters' }
              ]}
            >
              <Input.Password 
                placeholder="Create a strong password" 
                size="large"
              />
            </Form.Item>
            
            <button className='register-submit-btn' type="submit">
              <span className="btn-text">Create Account</span>
              <span className="btn-icon">→</span>
            </button>
          </Form>
          
          <div className="register-footer">
            <p className="register-footer-text">
              Already have an account?{' '}
              <Link className='register-login-link' to='/login'>
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register