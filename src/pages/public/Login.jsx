import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import logo from '../../assets/images/RSlogo2.png';

const Login = () => {
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [errors, setErrors]       = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { login }                 = useAuth();
  const navigate                  = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await authService.login(email, password);

      // ── Consent required (patient hasn't accepted T&C yet) ──
      // Backend returns success: false + consent_required: true + temp_token
      if (response.consent_required) {
        navigate('/consent', {
          state: {
            temp_token: response.temp_token,
            user:       response.user,
          },
        });
        return;
      }

      // ── Normal successful login ──
      if (response.success) {
        login(response.user);

        const role    = response.user?.role;
        const vs      = response.user?.verification_status;

        if (role === 'doctor') {
          if (vs === 'verified') {
            navigate('/doctor/dashboard');
          } else {
            navigate('/pending-approval');
          }
          return;
        }

        if (role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/patient/dashboard');
        }

      } else {
        setErrors({ general: response.message || 'Invalid email or password' });
      }

    } catch (error) {
      // authService throws on non-2xx, but login returns 403 with consent_required
      // so we need to check the error's response data too
      const errData = error?.responseData;
      if (errData?.consent_required) {
        navigate('/consent', {
          state: {
            temp_token: errData.temp_token,
            user:       errData.user,
          },
        });
        return;
      }
      setErrors({ general: error.message || 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Styles (unchanged from your original) ─────────────

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCE7F3',
    padding: '10px',   // كان 20px
    overflow: 'hidden'
};

  const formContainerStyle = {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(219, 39, 119, 0.15)',
    width: '100%',
    maxWidth: '420px',
};

  const logoContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '4px',
};

  const logoImageStyle = {
    width: '190px',
    height: '190px',
    objectFit: 'contain',
};

  const logoTextStyle = {
    fontSize: '28px',
    fontWeight: '700',
    color: '#831843',
    letterSpacing: '-0.5px',
    marginTop: '10px',
    textAlign: 'center',
};

  const logoSubtitleStyle = {
    fontSize: '14px',
    color: '#9D174D',
    marginTop: '0px',
    marginBottom: '8px',
    textAlign: 'center',
};

  const titleStyle = {
    fontSize: '24px',
    fontWeight: '700',
    color: '#831843',
    marginTop: '0px',
    marginBottom: '6px',
    textAlign: 'center',
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: '#9D174D',
    marginBottom: '16px',
    textAlign: 'center',
};

  const footerStyle = {
    marginTop: '8px',
    textAlign: 'center',
    fontSize: '14px',
    color: '#9D174D',
  };

  const linkStyle = {
    color: '#DB2777',
    textDecoration: 'none',
    fontWeight: '500',
    cursor: 'pointer',
  };

  const forgotPasswordStyle = {
    textAlign: 'right',
    marginTop: '-8px',
    marginBottom: '16px',
  };

  const errorBannerStyle = {
    backgroundColor: '#FCE7F2',
    border: '1px solid #DB2777',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '16px',
    color: '#DB2777',
    fontSize: '14px',
    textAlign: 'center',
  };

  return (
    <div style={containerStyle}>
      <div style={formContainerStyle}>
        <div style={logoContainerStyle}>
          <img src={logo} alt="Rossy Resilience Logo" style={logoImageStyle} />
          <div>
            <h1 style={logoTextStyle}>Rossy Resilience</h1>
          </div>
        </div>
        <p style={logoSubtitleStyle}>Your Health, Our Priority</p>

        <h2 style={titleStyle}>Welcome Back</h2>
        <p style={subtitleStyle}>Sign in to continue to your account</p>

        {errors.general && (
          <div style={errorBannerStyle}>{errors.general}</div>
        )}

        <form onSubmit={handleSignIn}>
          <Input
            label="Email Address"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            error={errors.email}
            required
            autoComplete="email"
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            error={errors.password}
            required
            autoComplete="current-password"
          />

          <div style={forgotPasswordStyle}>
            <Link to="/forgot-password" style={linkStyle}>
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '8px' }}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div style={footerStyle}>
          <p>
            Don't have an account?{' '}
            <span style={linkStyle} onClick={() => navigate('/role-selection')}>
              Sign up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;