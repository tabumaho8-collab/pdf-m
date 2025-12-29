import { useState } from 'react';
import { Box, Button, Typography, Paper, Select, MenuItem, FormControl, InputLabel, TextField, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { Document, Page, pdfjs } from 'react-pdf';
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";
import { db, storage } from '../../firebase';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// PDFワーカーの設定
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

// データ項目の定義
const dataFields = [
  // --- 会社情報 ---
  { label: '会社名', value: 'company.name' },
  { label: '会社名(カナ)', value: 'company.nameKana' },
  { label: '法人番号', value: 'company.number' },
  { label: '代表者役職', value: 'company.repTitle' },
  { label: '代表者 姓', value: 'company.repLastName' },
  { label: '代表者 名', value: 'company.repFirstName' },
  { label: '代表者 姓(カナ)', value: 'company.repLastNameKana' },
  { label: '代表者 名(カナ)', value: 'company.repFirstNameKana' },
  { label: '郵便番号', value: 'company.postalCode' },
  { label: '所在地', value: 'company.address' },
  { label: '電話番号', value: 'company.phone' },
  { label: 'FAX番号', value: 'company.fax' },
  { label: '労働保険番号', value: 'company.laborInsuranceNum' },
  { label: '雇用保険事業所番号', value: 'company.employmentInsuranceNum' },
  
  // --- 社員情報 ---
  { label: '社員 姓', value: 'employee.lastName' },
  { label: '社員 名', value: 'employee.firstName' },
  { label: '社員 姓(カナ)', value: 'employee.lastNameKana' },
  { label: '社員 名(カナ)', value: 'employee.firstNameKana' },
  { label: '社員番号', value: 'employee.employeeNumber' },
  { label: '生年月日(西暦)', value: 'employee.dateOfBirth' },
  { label: '生年月日(和暦)', value: 'employee.dateOfBirthJp' },
  { label: '性別', value: 'employee.gender' },
  { label: '住所', value: 'employee.address' },
  { label: '電話番号', value: 'employee.phone' },
  { label: 'マイナンバー', value: 'employee.myNumber' },
  { label: '基礎年金番号', value: 'employee.basicPensionNumber' },
  { label: '雇用保険被保険者番号', value: 'employee.employmentInsuranceNumber' },
  { label: '健康保険被保険者番号', value: 'employee.healthInsuranceNumber' },
];

export default function TemplatePage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [numPages, setNumPages] = useState(null);
  
  const [coords, setCoords] = useState({ x: '', y: '' });
  const [mappingFields, setMappingFields] = useState([]);
  const [selectedDataField, setSelectedDataField] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [referenceUrl, setReferenceUrl] = useState(''); 
  
  const [isUploading, setIsUploading] = useState(false);
  const [pageHeight, setPageHeight] = useState(0);

  // ファイル選択
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setCoords({ x: '', y: '' });
      setMappingFields([]);
      setTemplateName(file.name.replace('.pdf', ''));
    }
  };

  function onDocumentLoadSuccess({ numPages }) { setNumPages(numPages); }
  const onPageLoadSuccess = (page) => { setPageHeight(page.height); };

  // PDFクリック
  const handlePageClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = rect.height - (event.clientY - rect.top);
    setCoords({ x: x.toFixed(2), y: y.toFixed(2) });
  };

  const handleCoordChange = (key, value) => {
    setCoords(prev => ({ ...prev, [key]: value }));
  };

  // フィールド追加
  const handleAddField = () => {
    if (!coords.x || !coords.y || !selectedDataField) {
      alert('座標とデータ項目を選択してください。');
      return;
    }
    const newField = {
      dataKey: selectedDataField,
      x: parseFloat(coords.x),
      y: parseFloat(coords.y),
      fontSize: 10,
    };
    setMappingFields([...mappingFields, newField]);
    setCoords({ x: '', y: '' });
    setSelectedDataField('');
  };

  // フィールド削除
  const handleDeleteField = (index) => {
    const newFields = mappingFields.filter((_, i) => i !== index);
    setMappingFields(newFields);
  };

  // フィールド再編集（リストから消して入力欄に戻す）
  const handleEditField = (index) => {
    const field = mappingFields[index];
    setCoords({ x: field.x, y: field.y });
    setSelectedDataField(field.dataKey);
    handleDeleteField(index);
  };

  // 保存処理
  const handleSaveTemplate = async () => {
    if (!selectedFile || !templateName || mappingFields.length === 0) {
      alert('PDFファイル、テンプレート名、1つ以上のフィールド設定が必要です。');
      return;
    }
    setIsUploading(true);
    try {
      const pdfPath = `templates/${Date.now()}_${selectedFile.name}`;
      const storageRef = ref(storage, pdfPath);
      await uploadBytes(storageRef, selectedFile);

      const templateData = {
        templateName: templateName,
        referenceUrl: referenceUrl, 
        pdfPath: pdfPath,
        fields: mappingFields,
        createdAt: new Date(),
      };
      await addDoc(collection(db, "templates"), templateData);
      
      alert('テンプレートが正常に保存されました！');
      setSelectedFile(null);
      setMappingFields([]);
      setTemplateName('');
      setReferenceUrl('');
      setCoords({ x: '', y: '' });

    } catch (error) {
      console.error("保存失敗:", error);
      alert('保存中にエラーが発生しました。');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Paper sx={{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: 'transparent', display: 'flex', flexDirection: 'column' }}>
      
      <Box sx={{ p: 2, borderBottom: '10px solid white' }}>
        <Typography variant="h6" color="white" fontWeight="bold">テンプレート管理</Typography>
      </Box>

      <Box sx={{ flexGrow: 1, display: 'flex', overflow: 'hidden' }}>

        {/* 左サイドパネル */}
        <Box sx={{ width: '400px', p: 2, borderRight: '10px solid white', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
          
          <Button 
            variant="contained" 
            component="label" 
            sx={{
              backgroundColor: selectedFile ? '#fff58c' : 'white',
              color: '#006400', 
              border: '2px solid #006400',
              fontWeight: 'bold',
              '&:hover': { backgroundColor: selectedFile ? '#fff58c' : '#f0f0f0' }
            }}
          >
            {selectedFile ? 'PDF選択済み' : 'PDFファイルを選択'}
            <input type="file" accept="application/pdf" hidden onChange={handleFileChange} />
          </Button>

          <TextField 
            label="テンプレート名" 
            value={templateName} 
            onChange={(e) => setTemplateName(e.target.value)}
            variant="filled" 
            size="small"
            InputProps={{ style: { backgroundColor: 'white' } }}
          />

          <TextField 
            label="参照URL (リンク)" 
            value={referenceUrl} 
            onChange={(e) => setReferenceUrl(e.target.value)}
            variant="filled" 
            size="small"
            placeholder="https://..."
            InputProps={{ style: { backgroundColor: 'white' } }}
          />

          <Paper sx={{ p: 2, backgroundColor: coords.x ? '#fff58c' : 'transparent', border: '2px solid #ffd250', transition: 'background-color 0.3s' }}>
            <Typography gutterBottom sx={{ color: coords.x ? 'black' : 'white', fontWeight: 'bold' }}>
              1. PDF上をクリック または 直接入力
            </Typography>
            
            <TextField 
              label="X座標" 
              value={coords.x} 
              onChange={(e) => handleCoordChange('x', e.target.value)}
              type="number"
              fullWidth 
              size="small"
              sx={{ '& .MuiInputBase-root': { backgroundColor: 'white' } }}
            />
            <TextField 
              label="Y座標 (左下基準)" 
              value={coords.y} 
              onChange={(e) => handleCoordChange('y', e.target.value)}
              type="number"
              fullWidth 
              size="small" 
              sx={{ mt: 1, '& .MuiInputBase-root': { backgroundColor: 'white' } }}
            />
            
            <Typography gutterBottom sx={{ mt: 2, color: coords.x ? 'black' : 'white', fontWeight: 'bold' }}>
              2. 割り当てるデータを選択
            </Typography>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: coords.x ? 'black' : 'white' }}>データ項目</InputLabel>
              <Select
                value={selectedDataField}
                label="データ項目"
                onChange={(e) => setSelectedDataField(e.target.value)}
                sx={{ backgroundColor: 'white' }}
              >
                {dataFields.map(field => (
                  <MenuItem key={field.value} value={field.value}>{field.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button onClick={handleAddField} variant="contained" fullWidth sx={{ mt: 2 }}>
              フィールドを追加
            </Button>
          </Paper>

          <Typography variant="h6" color="white">設定済みフィールド</Typography>
          <Box sx={{ p: 1, backgroundColor: 'rgba(0,0,0,0.2)', minHeight: '150px' }}>
            {mappingFields.map((field, index) => (
              <Paper key={index} sx={{ p: 1, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" fontWeight="bold">{dataFields.find(df => df.value === field.dataKey)?.label}</Typography>
                  <Typography variant="caption">X: {field.x}, Y: {field.y}</Typography>
                </Box>
                <Box>
                  <IconButton size="small" onClick={() => handleEditField(index)} title="再編集">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDeleteField(index)} title="削除" color="error">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Paper>
            ))}
          </Box>
          
          <Button 
            onClick={handleSaveTemplate}
            variant="outlined"
            disabled={isUploading}
            sx={{
              mt: 'auto',
              color: '#006400',
              borderColor: '#006400',
              borderWidth: 2,
              fontWeight: 'bold',
              backgroundColor: 'white',
              '&:hover': { backgroundColor: '#006400', color: 'white' }
            }}
          >
            {isUploading ? '保存中...' : 'テンプレートを保存'}
          </Button>
        </Box>

        {/* 右メインエリア */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, textAlign: 'center', backgroundColor: '#555' }}>
          {selectedFile ? (
            <Document file={selectedFile} onLoadSuccess={onDocumentLoadSuccess}>
              {Array.from(new Array(numPages || 0), (el, index) => (
                <div 
                  key={`page_wrapper_${index + 1}`} 
                  onClick={handlePageClick}
                  style={{ position: 'relative', display: 'inline-block', marginBottom: '20px', border: '1px solid #ccc' }}
                >
                  <Page 
                    pageNumber={index + 1} 
                    onLoadSuccess={onPageLoadSuccess}
                    renderTextLayer={false} 
                    renderAnnotationLayer={false} 
                  />
                  {coords.x && coords.y && pageHeight > 0 && (
                    <div style={{
                      position: 'absolute',
                      left: `${coords.x}px`,
                      top: `${pageHeight - coords.y}px`, 
                      width: '10px', height: '10px', backgroundColor: 'red', borderRadius: '50%',
                      transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 10
                    }} />
                  )}
                  {mappingFields.map((field, idx) => (
                    <div key={idx} style={{
                      position: 'absolute',
                      left: `${field.x}px`,
                      top: `${pageHeight - field.y}px`,
                      border: '1px solid blue',
                      backgroundColor: 'rgba(0, 0, 255, 0.1)',
                      padding: '2px', fontSize: '10px', color: 'blue', fontWeight: 'bold',
                      transform: 'translate(0, -100%)', pointerEvents: 'none', whiteSpace: 'nowrap'
                    }}>
                      {dataFields.find(df => df.value === field.dataKey)?.label}
                    </div>
                  ))}
                </div>
              ))}
            </Document>
          ) : (
            <Box sx={{ display: 'grid', placeContent: 'center', height: '100%' }}>
              <Typography color="white">PDFファイルを選択してください。</Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Paper>
  );
}