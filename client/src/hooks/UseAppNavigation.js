// hooks/useAppNavigation.js

import { useNavigate } from 'react-router-dom';

export default function UseAppNavigation() {
  const navigate = useNavigate();
  
  const navigateTo = (path) => {
    navigate(path);
  };

  return { navigateTo };
}