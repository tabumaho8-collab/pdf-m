import { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { collection, onSnapshot } from "firebase/firestore"; 
import { db } from '../../firebase';
// ★★★ ここが修正点です ★★★
import EmployeeForm from './EmployeeForm';

export default function EmployeePage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    const employeesCollectionRef = collection(db, 'employees');
    const unsubscribe = onSnapshot(employeesCollectionRef, (snapshot) => {
      const employeesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEmployees(employeesData);
      setLoading(false);
    }, (error) => {
      console.error('[EmployeePage.jsx] onSnapshot: データ取得でエラーが発生しました。', error);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleNewEmployee = () => { 
    setSelectedEmployee({ id: 'new' }); 
  };
  const handleSaveSuccess = () => { 
    setSelectedEmployee(null); 
  };
  const handleSelectEmployee = (employee) => {
    setSelectedEmployee(employee);
  }

  return (
    <Paper sx={{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#8adfb7', borderRadius: 0, boxShadow: 'none' }}>
      <Box sx={{ display: 'flex', height: '100%' }}>
        <Box sx={{ width: '33.33%', borderRight: '10px solid white', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ p: 2, borderBottom: '10px solid white' }}>
            <Typography variant="h6" color="white" fontWeight="bold">社員リスト</Typography>
            <Button onClick={handleNewEmployee} variant="outlined" fullWidth sx={actionButtonStyles}>[+] 新規登録</Button>
          </Box>
          <List sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
            {loading ? <Typography color="white">読み込み中...</Typography> : employees.map((employee) => (
              <ListItem key={employee.id} disablePadding sx={{ mb: 1 }}>
                <ListItemButton onClick={() => handleSelectEmployee(employee)} selected={selectedEmployee?.id === employee.id} sx={listItemButtonStyles}>
                  <ListItemText 
                    primary={`${employee.lastName || ''} ${employee.firstName || ''}`}
                    secondary={`社員番号: ${employee.employeeNumber || '未設定'}`}
                    primaryTypographyProps={{ variant: 'h5', fontWeight: 'bold' }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          {/* ↓↓ ここでEmployeeFormが正しく使われます ↓↓ */}
          <EmployeeForm selectedEmployee={selectedEmployee} onSaveSuccess={handleSaveSuccess} />
        </Box>
      </Box>
    </Paper>
  );
}

const actionButtonStyles = {
  mt: 1, color: '#006400', borderColor: '#006400', borderWidth: 2, fontWeight: 'bold', backgroundColor: 'white',
  '&:hover': { backgroundColor: '#006400', borderColor: '#006400', color: 'white' }
};

const listItemButtonStyles = {
  border: '2px solid #ffd250', borderRadius: '8px', 
  '& .MuiListItemText-primary': { color: 'white' },
  '& .MuiListItemText-secondary': { color: 'rgba(255, 255, 255, 0.8)' },
  '&.Mui-selected': {
    backgroundColor: '#fff58c', '&:hover': { backgroundColor: '#fff58c' },
    '& .MuiListItemText-primary, & .MuiListItemText-secondary': { color: '#006400' }
  },
};