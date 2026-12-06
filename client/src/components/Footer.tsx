import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="container-site flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-muted">
        <span className="flex items-center gap-2 font-display text-lg text-fg">
          <Logo className="h-7 w-auto" />
          رجال الأمة
        </span>
        <nav aria-label="روابط سريعة" className="flex flex-wrap gap-x-5 gap-y-2 font-display">
          <a href="/#postList" className="text-fg-2 hover:text-accent">منشورات اليوم</a>
          <a href="/#schedule" className="text-fg-2 hover:text-accent">المقرر الأسبوعي</a>
          <Link to="/adhkar" className="text-fg-2 hover:text-accent">أذكار الصباح والمساء</Link>
          <Link to="/quran" className="text-fg-2 hover:text-accent">المصحف</Link>
          <Link to="/misbaha" className="text-fg-2 hover:text-accent">المسبحة</Link>
        </nav>
        <span>© {new Date().getFullYear()} رجال الأمة — جميع الحقوق محفوظة</span>
      </div>
    </footer>
  );
}
