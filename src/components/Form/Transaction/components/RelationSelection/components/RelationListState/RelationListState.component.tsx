import type { ReactNode } from "react";
import { CircleAlert, PackageOpen, RotateCw } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { LoadingSpinner } from "@/components/LoadingSpinner/LoadingSpinner.component";

const relationListMessages = {
  paymentMethod: {
    loading: {
      title: "Carregando métodos de pagamento",
      description: "Aguarde enquanto buscamos seus métodos."
    },
    error: {
      title: "Não foi possível carregar os métodos de pagamento.",
      description: "Tente novamente para exibir os métodos disponíveis."
    },
    empty: {
      title: "Nenhum método ativo.",
      description: "Crie um método de pagamento para usar nesta transação."
    }
  },
  origin: {
    loading: {
      title: "Carregando origens",
      description: "Aguarde enquanto buscamos suas origens."
    },
    error: {
      title: "Não foi possível carregar as origens",
      description: "Tente novamente para exibir as origens disponíveis."
    },
    empty: {
      title: "Nenhuma origem cadastrada",
      description: "Crie uma origem para vinculá-la a esta transação."
    }
  },
  category: {
    loading: {
      title: "Carregando categorias",
      description: "Aguarde enquanto buscamos suas categorias."
    },
    error: {
      title: "Não foi possível carregar as categorias",
      description: "Tente novamente para exibir as categorias disponíveis."
    },
    empty: {
      title: "Nenhuma categoria cadastrada",
      description: "Cadastre categorias para organizar suas transações."
    }
  },
  subCategory: {
    loading: {
      title: "Carregando subcategorias",
      description: "Aguarde enquanto buscamos as subcategorias."
    },
    error: {
      title: "Não foi possível carregar as subcategorias",
      description: "Tente novamente para exibir as subcategorias disponíveis."
    },
    empty: {
      title: "Nenhuma subcategoria disponível",
      description: "Não há subcategorias vinculadas às categorias selecionadas."
    }
  }
};

interface RelationListStateProps {
  relation: keyof typeof relationListMessages;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  children: ReactNode;
}

export function RelationListState({
  relation,
  isLoading,
  isError,
  isEmpty,
  onRetry,
  children
}: RelationListStateProps) {
  const messages = relationListMessages[relation];

  if (isLoading) {
    return (
      <RelationListMessage
        {...messages.loading}
        icon={<LoadingSpinner variant="orbit" size="lg" />}
      />
    );
  }

  if (isError) {
    return (
      <RelationListMessage
        {...messages.error}
        icon={<CircleAlert className="text-destructive h-8 w-8" />}
        retryAction={onRetry}
      />
    );
  }

  if (isEmpty) {
    return (
      <RelationListMessage
        {...messages.empty}
        icon={<PackageOpen className="text-muted-foreground h-8 w-8" />}
      />
    );
  }

  return children;
}

interface RelationListMessageProps {
  icon: ReactNode;
  title: string;
  description: string;
  retryAction?: () => void;
}

function RelationListMessage({
  icon,
  title,
  description,
  retryAction
}: RelationListMessageProps) {
  return (
    <div
      role={retryAction ? "alert" : "status"}
      className="flex min-h-36 flex-col items-center justify-center gap-3 text-center"
    >
      {icon}
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="text-muted-foreground max-w-sm text-sm">{description}</p>
      </div>
      {retryAction && (
        <Button type="button" variant="outline" size="sm" onClick={retryAction}>
          <RotateCw className="h-4 w-4" />
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
