import { useState } from 'react';
import { useGetAllParts, useSavePart } from '@/hooks/useInventory';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Loader2, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import type { Part } from '@/backend';

export default function InventoryPage() {
  const { data: parts, isLoading } = useGetAllParts();
  const savePart = useSavePart();
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Part>({
    id: '',
    name: '',
    brand: '',
    quantity: BigInt(0),
    purchasePrice: BigInt(0),
    salePrice: BigInt(0),
    supplier: '',
  });

  const filteredParts = parts?.filter((part) =>
    part.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockParts = parts?.filter((part) => part.quantity <= BigInt(3));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await savePart.mutateAsync({
        ...formData,
        id: formData.id || `part-${Date.now()}`,
      });
      toast.success('Peça salva com sucesso!');
      setDialogOpen(false);
      setFormData({
        id: '',
        name: '',
        brand: '',
        quantity: BigInt(0),
        purchasePrice: BigInt(0),
        salePrice: BigInt(0),
        supplier: '',
      });
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar peça');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Estoque</h1>
          <p className="text-muted-foreground">Gerenciamento de peças</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Peça
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Cadastrar Peça</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Peça *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brand">Marca Compatível</Label>
                  <Input
                    id="brand"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantidade *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0"
                    value={formData.quantity.toString()}
                    onChange={(e) => setFormData({ ...formData, quantity: BigInt(e.target.value || 0) })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supplier">Fornecedor</Label>
                  <Input
                    id="supplier"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="purchasePrice">Valor de Compra (R$)</Label>
                  <Input
                    id="purchasePrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={(Number(formData.purchasePrice) / 100).toFixed(2)}
                    onChange={(e) =>
                      setFormData({ ...formData, purchasePrice: BigInt(Math.round(parseFloat(e.target.value || '0') * 100)) })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salePrice">Valor de Venda (R$)</Label>
                  <Input
                    id="salePrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={(Number(formData.salePrice) / 100).toFixed(2)}
                    onChange={(e) =>
                      setFormData({ ...formData, salePrice: BigInt(Math.round(parseFloat(e.target.value || '0') * 100)) })
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={savePart.isPending}>
                  {savePart.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Salvar'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {lowStockParts && lowStockParts.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{lowStockParts.length}</strong> peça(s) com estoque baixo
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar peça..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Marca</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead className="text-right">Valor Venda</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredParts && filteredParts.length > 0 ? (
                  filteredParts.map((part) => (
                    <TableRow key={part.id}>
                      <TableCell className="font-medium">{part.name}</TableCell>
                      <TableCell>{part.brand || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {part.quantity.toString()}
                          {part.quantity <= BigInt(3) && (
                            <Badge variant="destructive" className="text-xs">Baixo</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{part.supplier || '-'}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(Number(part.salePrice) / 100)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      Nenhuma peça encontrada
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
