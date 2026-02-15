import { useEffect, useState } from 'react';
import { Form, Input } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';
import '../styles/login.css';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      const { data } = await axios.post('/users/login', values);

      if (data.success) {
        toast.success('Successfully logged in');
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({ ...data.user, password: '' }));
        setTimeout(() => navigate('/'), 500);
      } else {
        toast.error(data.message || 'Unable to login');
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // prevent if user has already logged in
  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/');
    }
  }, [navigate]);

  return (
    <div className="login-page">
      {loading && <Spinner />}

      <div className="login-decor" aria-hidden="true">
        <span className="login-shape login-shape-1" />
        <span className="login-shape login-shape-2" />
      </div>

      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <p className="login-kicker">Expense Manager</p>
            <h2 className="login-form-heading">Welcome Back</h2>
            <p className="login-subtitle">Sign in to continue managing your expenses</p>
          </div>

          <Form layout="vertical" onFinish={submitHandler} className="login-form">
            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, message: 'Please input your email!' }]}
            >
              <Input type="email" placeholder="name@example.com" size="large" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: 'Please input your password!' }]}
            >
              <Input.Password placeholder="Enter your password" size="large" />
            </Form.Item>

            <button className="login-submit-btn" type="submit">
              Sign In
            </button>

            <div className="login-footer">
              <Link className="register-page-login-link" to="/register">
                Don't have an account? Register here
              </Link>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default Login;
