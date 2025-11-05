import React from 'react';
import { HashRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { GroupPage } from './pages/GroupPage';
import { SearchPage } from './pages/SearchPage';
import { AuthPage } from './pages/AuthPage';
import { AuthProvider, useAuth } from './context/AuthContext';

const AppLayout: React.FC = () => {
    return (
        <div className="min-h-screen bg-dark text-gray-primary flex flex-col">
            <Header />
            <main className="flex-grow">
                <Outlet />
            </main>
        </div>
    );
};

const ProtectedRoute: React.FC = () => {
    const { user, loading } = useAuth();
    if(loading) return <div className="min-h-screen flex items-center justify-center bg-dark"><p>Loading...</p></div>; // Or a spinner component
    return user ? <AppLayout /> : <Navigate to="/auth" />;
}


function App() {
    return (
        <AuthProvider>
            <HashRouter>
                <Routes>
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/" element={<ProtectedRoute />}>
                        <Route index element={<HomePage />} />
                        <Route path="group/:groupId" element={<GroupPage />} />
                        <Route path="search/:groupId" element={<SearchPage />} />
                    </Route>
                </Routes>
            </HashRouter>
        </AuthProvider>
    );
}

export default App;
