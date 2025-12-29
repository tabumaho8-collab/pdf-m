import { useEffect } from 'react';
import { Box, Typography, TextField, Button, Divider, Paper } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const employeeSchema = z.object({
  lastName: z.string().min(1, '姓は必須です'),
  firstName: z.string().min(1, '名は必須です'),
  lastNameKana: z.string().optional(),
  firstNameKana: z.string().optional(),
  employeeNumber: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  myNumber: z.string().optional(),
  postalCode: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  dateOfHire: z.string().optional(),
  employmentStatus: z.string().optional(),
  basicPensionNumber: z.string().optional(),
  employmentInsuranceNumber: z.string().optional(),
  healthInsuranceNumber: z.string().optional(),
});

const blankFormValues = {
  lastName: '', firstName: '', lastNameKana: '', firstNameKana: '', employeeNumber: '',
  dateOfBirth: '', gender: '', myNumber: '', postalCode: '', address: '', phone: '',
  dateOfHire: '', employmentStatus: '', basicPensionNumber: '', employmentInsuranceNumber: '', healthInsuranceNumber: '',
};

const formFieldStyles = {
  '& label': { color: '#006400', fontWeight: 'bold' },
  '& label.Mui-focused': { color: '#006400' },
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'white',
    '& .MuiInputBase-input': { color: '#006400' },
    '& fieldset': { borderColor: '#ffd250', borderWidth: '2px' },
    '&:hover fieldset': { borderColor: '#ffd250' },
    '&.Mui-focused': {
      backgroundColor: '#fff5c9',
      '& fieldset': { borderColor: '#ffd250' },
    },
  },
};

export default function EmployeeForm({ selectedEmployee, onSaveSuccess }) {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: blankFormValues
  });

  useEffect(() => {
    if (selectedEmployee) {
      const formValues = selectedEmployee.id === 'new' ? blankFormValues : { ...blankFormValues, ...selectedEmployee };
      reset(formValues);
    }
  }, [selectedEmployee, reset]);

  const handleDelete = async () => {
    if (!selectedEmployee || selectedEmployee.id === 'new') return;
    if (window.confirm(`「${selectedEmployee.lastName} ${selectedEmployee.firstName}」の情報を本当に削除しますか？`)) {
      try {
        await deleteDoc(doc(db, 'employees', selectedEmployee.id));
        alert('社員情報を削除しました。');
        onSaveSuccess();
      } catch (error) {
        console.error("削除エラー: ", error);
        alert('情報の削除に失敗しました。');
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      if (selectedEmployee && selectedEmployee.id === 'new') {
        await addDoc(collection(db, "employees"), data);
        alert('社員情報を登録しました！');
      } else if (selectedEmployee) {
        if (window.confirm('この内容で情報を更新しますか？')) {
          await updateDoc(doc(db, 'employees', selectedEmployee.id), data);
          alert('社員情報を更新しました！');
        } else {
          return;
        }
      }
      onSaveSuccess();
    } catch (e) {
      console.error("DB保存エラー: ", e);
      alert('DB保存に失敗しました。');
    }
  };
  
  if (!selectedEmployee) {
    return (
      <Box sx={{ p: 2, display: 'grid', placeContent: 'center', height: '100%' }}>
        <Typography variant="h6" color="white">社員を選択するか、新規登録してください。</Typography>
      </Box>
    );
  }

  const isNew = selectedEmployee.id === 'new';

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#8adfb7' }}>
      <Box sx={{ p: 3, pb: 1 }}>
        <Typography variant="h5" color="white" gutterBottom align="center" sx={{ borderBottom: '2px solid #ffd250', pb: 1 }}>
          {isNew ? '社員情報の新規登録' : '社員情報の編集'}
        </Typography>
      </Box>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 3, pt: 2 }}>
          
          <Typography variant="h6" color="white" sx={{ mb: 1 }}>基本情報</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <Controller name="lastName" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} required label="姓" error={!!errors.lastName} helperText={errors.lastName?.message} />}/>
            <Controller name="firstName" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} required label="名" error={!!errors.firstName} helperText={errors.firstName?.message} />}/>
            <Controller name="lastNameKana" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="姓 (フリガナ)" />}/>
            <Controller name="firstNameKana" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="名 (フリガナ)" />}/>
            <Controller name="employeeNumber" control={control} render={({ field }) => <TextField {...field} sx={formFieldStyles} fullWidth label="社員番号" />}/>
          </Box>
          <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.2)' }} />

          <Typography variant="h6" color="white" sx={{ mb: 1 }}>個人情報</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <Controller name="dateOfBirth" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="生年月日" placeholder="例: 1990/01/01" /> }/>
            <Controller name="gender" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="性別" /> }/>
            <Controller name="myNumber" control={control} render={({ field }) => <TextField {...field} sx={formFieldStyles} fullWidth label="マイナンバー (個人番号)" /> }/>
            <Controller name="postalCode" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, width: '30%'}} label="郵便番号" /> }/>
            <Controller name="address" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="住所" /> }/>
            <Controller name="phone" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="電話番号" /> }/>
          </Box>
          <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.2)' }} />

          <Typography variant="h6" color="white" sx={{ mb: 1 }}>雇用・社会保険情報</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, pb: 2 }}>
            <Controller name="dateOfHire" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="入社年月日" placeholder="例: 2023/04/01" /> }/>
            <Controller name="employmentStatus" control={control} render={({ field }) => <TextField {...field} sx={{...formFieldStyles, flexGrow: 1}} label="雇用形態" placeholder="例: 正社員" /> }/>
            <Controller name="basicPensionNumber" control={control} render={({ field }) => <TextField {...field} sx={formFieldStyles} fullWidth label="基礎年金番号" /> }/>
            <Controller name="employmentInsuranceNumber" control={control} render={({ field }) => <TextField {...field} sx={formFieldStyles} fullWidth label="雇用保険被保険者番号" /> }/>
            <Controller name="healthInsuranceNumber" control={control} render={({ field }) => <TextField {...field} sx={formFieldStyles} fullWidth label="健康保険被保険者番号" /> }/>
          </Box>
        </Box>
        
        {/* ★★★ ここからが修正箇所 ★★★ */}
        <Paper elevation={3} sx={{ mt: 'auto', p: 2, backgroundColor: 'transparent', boxShadow: '0 -2px 5px rgba(0,0,0,0.1)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            
            {/* 削除ボタン（左側）。isNewがfalseの時だけ表示される */}
            {!isNew && (
              <Button
                variant="outlined"
                onClick={handleDelete}
                sx={{
                  borderColor: '#f76f6fff',
                  color: '#f76f6fff',
                  fontWeight: 'bold',
                  '&:hover': {
                    borderColor: '#f76f6fff',
                    backgroundColor: '#f76f6fff',
                    color: 'white'
                  }
                }}
              >
                削除する
              </Button>
            )}

            {/* キャンセルと登録/更新ボタン（右側）。常に表示される */}
            <Box sx={{ display: 'flex', gap: 1, marginLeft: 'auto' }}>
              <Button
                variant="outlined"
                onClick={onSaveSuccess}
                sx={{
                  borderColor: '#f76f6fff',
                  color: '#f76f6fff',
                  '&:hover': {
                    borderColor: '#f76f6fff',
                    backgroundColor: '#f76f6fff',
                    color: 'white'
                  }
                }}
              >
                キャンセル
              </Button>
              <Button 
                type="submit" 
                variant="outlined" 
                sx={{ 
                  color: '#006400', borderColor: '#006400', borderWidth: 2, fontWeight: 'bold', backgroundColor: 'white', 
                  '&:hover': { backgroundColor: '#006400', borderColor: '#006400', color: 'white' } 
                }}
              >
                {isNew ? '登録する' : '更新する'}
              </Button>
            </Box>
          </Box>
        </Paper>
        {/* ★★★ ここまでが修正箇所 ★★★ */}

      </Box>
    </Box>
  );
}