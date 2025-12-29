// src/features/dashboard/DashboardHome.jsx (【最終デザイン調整版】)

import { Box, Typography, Avatar } from '@mui/material';
import { useAuth } from '../auth/useAuth.js';

export default function DashboardHome() {
  const { currentUser } = useAuth();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <Avatar
        alt={currentUser?.displayName || ''}
        src={currentUser?.photoURL || ''}
        sx={{
          // ★ アイコンサイズを大きくする (例: 150px)
          width: 150,
          height: 150, 
          mb: 3, 
          border: '4px solid white', // アイコンに合わせて枠線も少し太く
        }}
      >
        {/* フォントサイズもアイコンに合わせて大きくする */}
        <Typography variant="h2">
          {currentUser?.displayName?.charAt(0).toUpperCase()}
        </Typography>
      </Avatar>
      <Typography variant="h3" fontWeight="bold">
        ようこそ！
      </Typography>
      {/* ★ ご指定の通り h4 に変更 */}
      <Typography variant="h4">
        {currentUser?.displayName}さん
      </Typography>
    </Box>
  );
}