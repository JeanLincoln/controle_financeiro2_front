import { format, parseISO } from "date-fns";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/Card/Card.component";
import { LoadingSpinner } from "@/components/LoadingSpinner/LoadingSpinner.component";

import { ProfileForm } from "./components/ProfileForm/ProfileForm.component";
import { useProfileScreen } from "./hooks/useProfileScreen.hook";

function ProfileContent() {
  const { canReadProfile, canUpdateProfile, isLoading, user } =
    useProfileScreen();

  if (!canReadProfile) {
    return <p>Sua conta precisa de permissão para consultar o perfil.</p>;
  }

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Carregando perfil"
        className="flex items-center justify-center py-12"
      >
        <LoadingSpinner variant="orbit" size="lg" />
      </div>
    );
  }

  if (!user) {
    return <p role="alert">Não foi possível carregar os dados do perfil.</p>;
  }

  if (canUpdateProfile) return <ProfileForm user={user} />;

  const birthDate =
    typeof user.birthDate === "string"
      ? parseISO(user.birthDate)
      : user.birthDate;

  return (
    <>
      <p className="text-muted-foreground mb-4 text-sm">
        Seu perfil está disponível para consulta.
      </p>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="font-medium">Nome</dt>
          <dd>
            {user.firstName} {user.lastName}
          </dd>
        </div>
        <div>
          <dt className="font-medium">E-mail</dt>
          <dd>{user.email}</dd>
        </div>
        {birthDate && (
          <div>
            <dt className="font-medium">Data de nascimento</dt>
            <dd>{format(birthDate, "dd/MM/yyyy")}</dd>
          </div>
        )}
      </dl>
    </>
  );
}

export function ProfileScreen() {
  return (
    <div className="container mx-auto flex min-h-screen max-w-3xl flex-col gap-4 p-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Meu perfil</CardTitle>
          <CardDescription>
            Dados pessoais e credenciais de acesso.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileContent />
        </CardContent>
      </Card>
    </div>
  );
}
