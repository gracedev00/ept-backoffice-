import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useNavigate, Link } from "react-router-dom"
import { toast } from "sonner"
import { Mail, ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import AuthLayout from "@/layouts/AuthLayout"

const forgotSchema = z.object({
  email: z.string().email("Email invalide"),
})

type ForgotForm = z.infer<typeof forgotSchema>

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  })

  const onSubmit = async (_data: ForgotForm) => {
    setSubmitting(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      toast.success("Un code de réinitialisation a été envoyé à votre email")
      navigate("/verify-reset-code")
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
          <CardTitle className="text-xl font-bold">Mot de passe oublié</CardTitle>
          <p className="text-xs text-muted-foreground">
            Saisissez votre email pour recevoir un code de réinitialisation.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@mjept.org"
                  className="pl-10"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitting ? "Envoi..." : "Envoyer le code"}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/login" className="inline-flex items-center text-sm text-primary hover:underline">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Retour à la connexion
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
