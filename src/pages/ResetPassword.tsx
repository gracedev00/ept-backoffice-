import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useNavigate, Link } from "react-router-dom"
import { toast } from "sonner"
import { Key, Lock, ArrowLeft, Loader2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import AuthLayout from "@/layouts/AuthLayout"

const codeSchema = z.object({
  code: z.string().length(6, "Le code doit contenir 6 chiffres").regex(/^\d{6}$/, "Code invalide"),
})

const passwordSchema = z
  .object({
    password: z.string().min(6, "Au moins 6 caractères"),
    confirm: z.string().min(1, "Confirmation requise"),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirm"],
  })

type CodeForm = z.infer<typeof codeSchema>
type PasswordForm = z.infer<typeof passwordSchema>

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)

  const codeForm = useForm<CodeForm>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  })

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirm: "" },
  })

  const handleVerifyCode = async (_data: CodeForm) => {
    setSubmitting(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      toast.success("Code vérifié avec succès")
      setStep(2)
    } catch {
      toast.error("Code invalide ou expiré")
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (_data: PasswordForm) => {
    setSubmitting(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      toast.success("Mot de passe réinitialisé avec succès")
      navigate("/login")
    } catch {
      toast.error("Une erreur est survenue")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <Card className="shadow-xl">
        <CardHeader className="space-y-4 pb-6 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center">
            <img src="/logo-icon.jpeg" alt="MJEPT" className="h-full w-full rounded-full object-cover ring-2 ring-primary/20" />
          </div>
          <CardTitle className="text-xl font-bold">Réinitialisation du mot de passe</CardTitle>
          <p className="text-xs text-muted-foreground">
            {step === 1
              ? "Saisissez le code à 6 chiffres reçu par email."
              : "Choisissez un nouveau mot de passe."}
          </p>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <form onSubmit={codeForm.handleSubmit(handleVerifyCode)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="code">Code de vérification</Label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="code"
                    placeholder="123456"
                    maxLength={6}
                    className="pl-10 text-center text-lg tracking-widest"
                    {...codeForm.register("code")}
                  />
                </div>
                {codeForm.formState.errors.code && (
                  <p className="text-sm text-destructive">{codeForm.formState.errors.code.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {submitting ? "Vérification..." : "Vérifier le code"}
              </Button>

              <div className="text-center">
                <Link to="/forgot-password" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  Retour
                </Link>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={passwordForm.handleSubmit(handleResetPassword)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="password">Nouveau mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10"
                    {...passwordForm.register("password")}
                  />
                </div>
                {passwordForm.formState.errors.password && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm">Confirmer le mot de passe</Label>
                <div className="relative">
                  <Check className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirm"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10"
                    {...passwordForm.register("confirm")}
                  />
                </div>
                {passwordForm.formState.errors.confirm && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.confirm.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {submitting ? "Réinitialisation..." : "Réinitialiser le mot de passe"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
