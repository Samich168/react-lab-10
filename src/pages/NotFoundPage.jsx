import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <>
      <h1>Страница не найдена</h1>
      <p><Link to="/">Вернуться к операциям</Link></p>
    </>
  );
}
