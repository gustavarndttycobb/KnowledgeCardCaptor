import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './ui/components/Layout';
import { Home } from './ui/pages/Home';
import { StudyDetail } from './ui/pages/StudyDetail';
import { CreateStudy } from './ui/pages/CreateStudy';
import { EditStudy } from './ui/pages/EditStudy';

export function App() {
    return (
        <BrowserRouter>
            <Layout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/study/:id" element={<StudyDetail />} />
                    <Route path="/create" element={<CreateStudy />} />
                    <Route path="/edit/:id" element={<EditStudy />} />
                </Routes>
            </Layout>
        </BrowserRouter>
    );
}
