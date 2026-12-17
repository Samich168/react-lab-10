import { useNavigate } from 'react-router-dom';
import TransactionForm from '../components/TransactionForm.jsx';
import { useFinanceContext } from '../context/FinanceContext.jsx';

export default function AddPage() {
  const { addTransaction } = useFinanceContext();
  const navigate = useNavigate();

  function save(draft) {
    addTransaction(draft);
    navigate('/');
  }

  return (
    <>
      <h1>Новая операция</h1>
      <TransactionForm onSave={save} onCancel={() => navigate('/')} />
    </>
  );
}
