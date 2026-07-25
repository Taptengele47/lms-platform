import { Routes, Route } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import AccountLayout from '../components/layout/AccountLayout';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from './ProtectedRoute';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import CourseCatalog from '../pages/CourseCatalog';
import CourseDetails from '../pages/CourseDetails';
import Cart from '../pages/Cart';
import CheckoutSuccess from '../pages/CheckoutSuccess';
import CheckoutCancelled from '../pages/CheckoutCancelled';
import About from '../pages/About';
import Contact from '../pages/Contact';
import FAQ from '../pages/FAQ';
import NotFound from '../pages/NotFound';

import LearnerDashboard from '../pages/learner/LearnerDashboard';
import Wishlist from '../pages/learner/Wishlist';
import Certificates from '../pages/learner/Certificates';
import PaymentHistory from '../pages/learner/PaymentHistory';
import Notifications from '../pages/learner/Notifications';
import Settings from '../pages/learner/Settings';
import CoursePlayer from '../pages/learner/CoursePlayer';
import QuizTake from '../pages/learner/QuizTake';

import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminCourses from '../pages/admin/AdminCourses';
import AdminCourseForm from '../pages/admin/AdminCourseForm';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminLearners from '../pages/admin/AdminLearners';
import AdminCoupons from '../pages/admin/AdminCoupons';
import AdminInstructorApplications from '../pages/admin/AdminInstructorApplications';
import InstructorApply from '../pages/InstructorApply';
import InstructorDashboard from '../pages/instructor/InstructorDashboard';
import AdminSales from '../pages/admin/AdminSales';
import AdminCertificates from '../pages/admin/AdminCertificates';
import AdminReviews from '../pages/admin/AdminReviews';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Full-bleed lesson player - no navbar/footer chrome */}
      <Route element={<ProtectedRoute roles={['LEARNER', 'INSTRUCTOR', 'ADMIN']} />}>
        <Route path="/learn/:enrollmentId" element={<CoursePlayer />} />
        <Route path="/learn/:enrollmentId/quiz/:quizId" element={<QuizTake />} />
      </Route>

      <Route element={<MainLayout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<CourseCatalog />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout/success" element={<CheckoutSuccess />} />
        <Route path="/checkout/cancelled" element={<CheckoutCancelled />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/instructor/apply" element={<InstructorApply />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Learner account section */}
        <Route element={<ProtectedRoute roles={['LEARNER', 'INSTRUCTOR', 'ADMIN']} />}>
          <Route element={<AccountLayout />}>
            <Route path="/dashboard" element={<LearnerDashboard />} />
            <Route path="/dashboard/wishlist" element={<Wishlist />} />
            <Route path="/dashboard/certificates" element={<Certificates />} />
            <Route path="/dashboard/payments" element={<PaymentHistory />} />
            <Route path="/dashboard/notifications" element={<Notifications />} />
            <Route path="/dashboard/settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Instructor teaching section */}
        <Route element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']} />}>
          <Route path="/instructor" element={<InstructorDashboard />} />
          <Route path="/instructor/courses/new" element={<AdminCourseForm />} />
          <Route path="/instructor/courses/:id/edit" element={<AdminCourseForm />} />
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
            <Route path="/admin/courses/new" element={<AdminCourseForm />} />
            <Route path="/admin/courses/:id/edit" element={<AdminCourseForm />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/learners" element={<AdminLearners />} />
            <Route path="/admin/sales" element={<AdminSales />} />
            <Route path="/admin/certificates" element={<AdminCertificates />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/coupons" element={<AdminCoupons />} />
            <Route path="/admin/instructor-applications" element={<AdminInstructorApplications />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
