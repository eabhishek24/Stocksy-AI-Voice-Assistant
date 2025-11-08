import React from 'react';
import ReactDOM from 'react-dom/client';

import UserQuizPage from './UserQuizPage';

import NavBar from './NavBar';
import Footer from './Footer';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <NavBar />
    <UserQuizPage />
    <Footer />
  </React.StrictMode>
);

