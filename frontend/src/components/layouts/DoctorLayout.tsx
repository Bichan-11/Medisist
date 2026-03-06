'use client';

import { RoleProtected } from '@/components/hoc/RoleProtected';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import { LayoutDashboard, Users, FileText, LogOut, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export function DoctorLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const navItems = [
        { href: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/doctor/patients', label: 'Patients', icon: Users },
        { href: '/doctor/reports', label: 'Lab Reports', icon: FileText },
    ];

    return (
        <RoleProtected allowedRoles={['DOCTOR']}>
            <div className="min-h-screen bg-background">
                {/* Sidebar */}
                <aside className="fixed left-0 top-0 h-full w-64 border-r bg-card p-4 flex flex-col">
                    <div className="flex items-center gap-2 mb-8 px-2">
                        <div className="h-10 w-10 rounded-lg bg-doctor flex items-center justify-center">
                            <Stethoscope className="h-6 w-6 text-doctor-foreground" />
                        </div>
                        <div>
                            <h2 className="font-bold">Doctor Portal</h2>
                            <p className="text-xs text-muted-foreground">{user?.name}</p>
                        </div>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link key={item.href} href={item.href}>
                                    <Button
                                        variant={isActive ? 'default' : 'ghost'}
                                        className={`w-full justify-start ${isActive ? 'bg-doctor hover:bg-doctor/90' : ''}`}
                                    >
                                        <item.icon className="h-4 w-4 mr-2" />
                                        {item.label}
                                    </Button>
                                </Link>
                            );
                        })}
                    </nav>

                    <Button variant="ghost" onClick={handleLogout} className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10">
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                    </Button>
                </aside>

                {/* Main Content */}
                <main className="ml-64 p-8">
                    {children}
                </main>
            </div>
        </RoleProtected>
    );
}
