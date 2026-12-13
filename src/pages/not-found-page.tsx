import { useNavigate } from "react-router";
import { Button } from "../components/atoms/button";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="page empty-state">
      <p className="eyebrow">404 error</p>
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or has been moved.</p>
      <Button onClick={() => void navigate("/dashboard")}>Return to dashboard</Button>
    </div>
  );
}
