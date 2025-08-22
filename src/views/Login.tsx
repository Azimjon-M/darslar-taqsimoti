// src/views/Login.tsx
import { useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { FormValues } from '../types';
import ImageWithFallback from '../components/ImageWithFallback';
import { login } from '../services/login';
import type { ApiError } from '../types';
import { setToken } from '../services/index.ts';

const demoAccounts = [
    { username: 'teacher', password: 'teacher', role: 'teacher' },
    { username: 'boshliq', password: 'boshliq', role: 'boshliq' },
    { username: 'superadmin', password: 'superadmin', role: 'superadmin' },
];

export default function Login() {
    // const baseURL = import.meta.env.VITE_API_BASE_URL; API uchun ishlatiladi
    const navigate = useNavigate();

    const [showPwd, setShowPwd] = useState(false);

    const [alertMsg, setAlertMsg] = useState<string | null>(null);
    const hideTimer = useRef<number | null>(null);

    function pushAlert(msg: string) {
        setAlertMsg(msg);
        if (hideTimer.current) window.clearTimeout(hideTimer.current);
        hideTimer.current = window.setTimeout(() => setAlertMsg(null), 4000);
    }

    const formik = useFormik<FormValues>({
        initialValues: { username: '', password: '', remember: true },
        validationSchema: Yup.object({
            username: Yup.string()
                .min(3, 'Kamida 3 ta belgi')
                .required('Majburiy'),
            password: Yup.string()
                .min(5, 'Kamida 6 ta belgi')
                .required('Majburiy'),
            remember: Yup.boolean(),
        }),
        onSubmit: async (values, helpers) => {
            helpers.setSubmitting(true);
            setAlertMsg(null);
            try {
                const res = await login({
                    username: values.username,
                    password: values.password,
                });

                // Agar foydalanuvchi bloklangan bo'lsa
                if (!res.user.is_active) {
                    pushAlert(
                        "Profil faol emas. Administrator bilan bog'laning."
                    );
                    return;
                }
                // Token/rol/user saqlash
                setToken(res.access);
                localStorage.setItem('refresh_token', res.refresh);
                localStorage.setItem('username', res.user.username);
                localStorage.setItem('full_name', res.user.full_name);
                if (values.remember) localStorage.setItem('remember', '1');

                // Redirect
                // const from = (location.state as { from?: Location } | undefined)
                //     ?.from?.pathname;

                navigate('/user-cabinet', { replace: true });
            } catch (e) {
                const err = e as ApiError;
                // Fieldga emas, global alertga chiqaramiz
                pushAlert(err.message || 'Login amalga oshmadi');
            } finally {
                helpers.setSubmitting(false);
            }
        },
    });

    const {
        values,
        errors,
        touched,
        isSubmitting,
        isValid,
        dirty,
        handleSubmit,
        handleChange,
        handleBlur,
    } = formik;

    const canSubmit = isValid && dirty && !isSubmitting;

    useEffect(() => {
        return () => {
            if (hideTimer.current) window.clearTimeout(hideTimer.current);
        };
    }, []);

    return (
        <>
            {/* Global alert (4s auto-hide) */}
            {alertMsg && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-2rem)] max-w-xl">
                    <div className="alert alert-error shadow-lg">
                        <span>{alertMsg}</span>
                    </div>
                </div>
            )}
            {/* Desktop split */}
            <div className="hidden md:grid grid-cols-2 min-h-screen">
                {/* Left */}
                <div className="flex items-center justify-center p-8 lg:p-12">
                    <div className="w-full max-w-lg">
                        <header className="mb-8">
                            <h1 className="text-3xl lg:text-4xl text-base-content mb-2">
                                Dars taqsimoti
                            </h1>
                            <p className="text-base-content/70 text-lg">
                                Darslarni boshqarish uchun kirish
                            </p>

                            <div className="mt-4 text-sm text-base-content/70 space-y-1">
                                <p>
                                    <strong>Demo hisoblar:</strong>
                                </p>
                                {demoAccounts.map((a) => (
                                    <p key={a.username}>
                                        • <code>{a.username}</code> /{' '}
                                        <code>{a.password}</code> — {a.role}
                                    </p>
                                ))}
                            </div>
                        </header>
                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="space-y-4"
                        >
                            {/* Username */}
                            <div className="flex flex-col form-control">
                                <label htmlFor="username" className="label">
                                    <span className="label-text">
                                        Foydalanuvchi nomi
                                    </span>
                                </label>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    placeholder="Foydalanuvchi nomingizni kiriting"
                                    autoComplete="username"
                                    className={`w-full input input-bordered h-12 mt-1 ${
                                        touched.username && errors.username
                                            ? 'input-error'
                                            : ''
                                    }`}
                                    value={values.username}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                />
                                {touched.username && errors.username && (
                                    <span className="label-text-alt text-error mt-1">
                                        {errors.username}
                                    </span>
                                )}
                            </div>

                            {/* Password */}
                            <div className="flex flex-col form-control">
                                <label htmlFor="password" className="label">
                                    <span className="label-text">Parol</span>
                                </label>

                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPwd ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        className={`input input-bordered h-12 w-full pr-12 mt-1 ${
                                            touched.password && errors.password
                                                ? 'input-error'
                                                : ''
                                        }`}
                                        value={values.password}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-ghost btn-square absolute top-2 right-2 z-30"
                                        onClick={() => setShowPwd((s) => !s)}
                                        aria-label={
                                            showPwd
                                                ? 'Parolni yashirish'
                                                : 'Parolni ko‘rsatish'
                                        }
                                    >
                                        {showPwd ? (
                                            <EyeOff className="w-5 h-5" />
                                        ) : (
                                            <Eye className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>

                                {touched.password && errors.password && (
                                    <span className="label-text-alt text-error mt-1">
                                        {errors.password}
                                    </span>
                                )}
                            </div>
                            {/* Submit */}
                            <button
                                type="submit"
                                className="btn btn-info w-full h-12"
                                disabled={!canSubmit}
                            >
                                {isSubmitting ? (
                                    <span className="loading loading-spinner" />
                                ) : (
                                    'Kirish'
                                )}
                            </button>
                        </form>
                        <footer className="mt-8 text-center text-sm text-base-content/70">
                            © 2025 Ta'lim boshqaruv tizimi
                        </footer>
                    </div>
                </div>

                {/* Right image */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-black/40 z-10" />
                    <ImageWithFallback
                        src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80"
                        alt="Darsxona"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-8 left-8 right-8 z-20 text-white">
                        <h2 className="text-2xl lg:text-3xl mb-2">
                            Ta'lim jarayonini boshqaring
                        </h2>
                        <p className="text-lg opacity-90">
                            Darslar, o‘qituvchilar va jadvallarni oson tarzda
                            tashkil eting
                        </p>
                    </div>
                </div>
            </div>

            {/* Mobile */}
            <div className="md:hidden min-h-screen bg-gradient-to-br from-base-200 to-base-300 flex flex-col justify-center p-4">
                <div className="w-full max-w-sm mx-auto">
                    <div className="text-center mb-8">
                        <div className="mb-4">
                            <div className="w-16 h-16 bg-info rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <div className="w-8 h-8 bg-primary-content rounded-lg" />
                            </div>
                        </div>
                        <h1 className="text-2xl text-base-content mb-2">
                            Dars taqsimoti
                        </h1>
                        <p className="text-base-content/70 text-sm">
                            Hisobingizga kirish
                        </p>
                    </div>

                    <div className="card bg-base-100/90 backdrop-blur-sm border border-base-300 rounded-2xl shadow-lg">
                        <div className="card-body">
                            <form
                                onSubmit={handleSubmit}
                                noValidate
                                className="space-y-4"
                            >
                                <div className="form-control">
                                    <label
                                        htmlFor="m-username"
                                        className="label"
                                    >
                                        <span className="label-text">
                                            Foydalanuvchi nomi
                                        </span>
                                    </label>
                                    <input
                                        id="m-username"
                                        name="username"
                                        type="text"
                                        placeholder="Foydalanuvchi nomingizni kiriting"
                                        className={`w-full input input-bordered h-12 mt-1 ${
                                            touched.username && errors.username
                                                ? 'input-error'
                                                : ''
                                        }`}
                                        value={values.username}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        required
                                    />
                                    {touched.username && errors.username && (
                                        <span className="label-text-alt text-error mt-1">
                                            {errors.username}
                                        </span>
                                    )}
                                </div>

                                <div className="form-control">
                                    <label
                                        htmlFor="m-password"
                                        className="label"
                                    >
                                        <span className="label-text">
                                            Parol
                                        </span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="m-password"
                                            name="password"
                                            type={showPwd ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            className={`input input-bordered h-12 w-full pr-12 mt-1 ${
                                                touched.password &&
                                                errors.password
                                                    ? 'input-error'
                                                    : ''
                                            }`}
                                            value={values.password}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-ghost btn-square absolute right-2 top-2 z-20"
                                            onClick={() =>
                                                setShowPwd((s) => !s)
                                            }
                                            aria-label={
                                                showPwd
                                                    ? 'Parolni yashirish'
                                                    : 'Parolni ko‘rsatish'
                                            }
                                        >
                                            {showPwd ? (
                                                <EyeOff className="w-5 h-5" />
                                            ) : (
                                                <Eye className="w-5 h-5" />
                                            )}
                                        </button>
                                    </div>
                                    {touched.password && errors.password && (
                                        <span className="label-text-alt text-error mt-1">
                                            {errors.password}
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-info w-full h-12"
                                    disabled={!canSubmit}
                                >
                                    {isSubmitting ? (
                                        <span className="loading loading-spinner" />
                                    ) : (
                                        'Kirish'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="mt-6 bg-base-200 border border-base-300 rounded-xl p-4">
                        <p className="text-xs text-base-content/70 mb-3 text-center">
                            Demo hisoblar:
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            {demoAccounts.map((a) => (
                                <div
                                    key={a.username}
                                    className="bg-base-100 rounded-lg p-2 text-center"
                                >
                                    <div className="font-medium text-base-content">
                                        {a.username}
                                    </div>
                                    <div className="text-base-content/70">
                                        {a.password}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 text-center text-xs text-base-content/70">
                        © 2025 Ta'lim boshqaruv tizimi
                    </div>
                </div>
            </div>
        </>
    );
}
