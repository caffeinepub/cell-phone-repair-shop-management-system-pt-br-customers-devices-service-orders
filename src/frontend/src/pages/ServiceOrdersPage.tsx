import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ServiceOrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Ordens de Serviço</h1>
        <p className="text-muted-foreground">Gerenciamento de ordens de serviço</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Ordens</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Em desenvolvimento...</p>
        </CardContent>
      </Card>
    </div>
  );
}
