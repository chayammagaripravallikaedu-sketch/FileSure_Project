import { ErrorBoundary } from './components/ErrorBoundary';
import { CompanySearchPage } from './pages/CompanySearchPage';

export function App() {
  return (
    <ErrorBoundary>
      <CompanySearchPage />
    </ErrorBoundary>
  );
}

export default App;
