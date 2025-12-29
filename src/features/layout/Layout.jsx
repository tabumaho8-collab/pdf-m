import { Box, Typography, Button, Avatar } from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

// ▼▼▼ ここが重要！ useAuth を正しく読み込む ▼▼▼
import { useAuth } from '../../features/auth/useAuth';

import LogoutIcon from '@mui/icons-material/Logout';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import SettingsIcon from '@mui/icons-material/Settings';

const menuItems = [
  { text: '会社DB', path: '/company', icon: <BusinessIcon /> },
  { text: '社員DB', path: '/employee', icon: <PeopleIcon /> },
  { text: '帳票入力', path: '/documents', icon: <NoteAddIcon /> },
  { text: 'テンプレート管理', path: '/templates', icon: <SettingsIcon /> },
];

export default function Layout() {
  // useAuth() を使ってログイン情報を取得
  const { currentUser, logout } = useAuth();
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("ログアウトに失敗しました:", error);
    }
  };

  const getInitials = (name = '') => name.charAt(0).toUpperCase();

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#8adfb7' }}>
      
      {/* 左サイドバー */}
      <Box sx={{ width: '280px', padding: 2, display: 'flex', flexDirection: 'column', borderRight: '10px solid white' }}>
        
        {/* ユーザー情報 */}
        <Box
          onClick={() => navigate('/')}
          sx={{
            display: 'flex', alignItems: 'center', cursor: 'pointer', marginBottom: 2, padding: 1.5,
            border: '2px solid #ffd250', borderRadius: 1,
            backgroundColor: location.pathname === '/' ? '#fff58c' : 'transparent',
            '&:hover': {
              backgroundColor: location.pathname === '/' ? '#fff58c' : 'rgba(255, 245, 140, 0.1)',
            },
          }}
        >
          <Avatar
            alt={currentUser?.displayName || ''}
            src={currentUser?.photoURL ? currentUser.photoURL : undefined}
            sx={{ width: 40, height: 40, mr: 1.5, border: '2px solid white', bgcolor: '#888' }}
          >
            {getInitials(currentUser?.displayName)}
          </Avatar>
          <Typography fontWeight="bold" color={location.pathname === '/' ? 'black' : 'white'}>
            {currentUser?.displayName?.toUpperCase() || 'GUEST'}
          </Typography>
        </Box>

        {/* メニューボタン */}
        {menuItems.map((item) => (
          <Button
            key={item.text}
            onClick={() => navigate(item.path)}
            startIcon={item.icon}
            sx={{
              justifyContent: 'flex-start', marginBottom: 1, padding: 1.5,
              border: '2px solid #ffd250', color: 'white', fontWeight: 'bold',
              backgroundColor: location.pathname.startsWith(item.path) ? '#fff58c' : 'transparent',
              '&:hover': {
                borderColor: '#ffd250',
                backgroundColor: 'rgba(255, 245, 140, 0.2)',
              },
              ...(location.pathname.startsWith(item.path) && { color: 'black' }),
            }}
          >
            {item.text}
          </Button>
        ))}

        <Box sx={{ flexGrow: 1 }} />

        {/* ログアウトボタン */}
        <Button
          variant="contained"
          onClick={handleLogout}
          startIcon={<LogoutIcon />}
          sx={{ 
            backgroundColor: '#f76f6fff', 
            color: 'white',
            fontWeight: 'bold',
            '&:hover': { backgroundColor: '#d32f2f' }
          }}
        >
          ログアウト
        </Button>
      </Box>

      {/* 右メインコンテンツ */}
      <Box sx={{ flexGrow: 1, padding: 3, color: 'white', overflowY: 'auto' }}>
        <Outlet />
      </Box>
    </Box>
  );
}