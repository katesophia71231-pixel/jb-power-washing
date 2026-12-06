import AppRouter from "./router.jsx";
import { AuthProvider } from "./providers/AuthProvider.jsx";

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
