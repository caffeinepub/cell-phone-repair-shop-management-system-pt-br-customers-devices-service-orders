import { useState } from 'react';
import { useGetSettings, useSaveSettings } from '@/hooks/useSettings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { ExternalBlob } from '@/backend';

export default function SettingsPage() {
  const { data: settings, isLoading } = useGetSettings();
  const saveSettings = useSaveSettings();
  const [formData, setFormData] = useState({
    name: settings?.name || '',
    contactNumber: settings?.contactNumber || '',
    templateMsg: settings?.templateMsg || '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let logo = settings?.logo;

      if (logoFile) {
        const arrayBuffer = await logoFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        logo = ExternalBlob.fromBytes(uint8Array);
      }

      await saveSettings.mutateAsync({
        name: formData.name,
        contactNumber: formData.contactNumber,
        templateMsg: formData.templateMsg,
        logo,
      });

      toast.success('Configurações salvas com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar configurações');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configurações</h1>
        <p className="text-muted-foreground">Configurações da empresa</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações da Empresa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Empresa</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="FP Cell Assistência"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactNumber">Telefone de Contato</Label>
              <Input
                id="contactNumber"
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                placeholder="(00) 00000-0000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo">Logo da Empresa</Label>
              <div className="flex items-center gap-4">
                {(logoPreview || settings?.logo) && (
                  <img
                    src={logoPreview || settings?.logo?.getDirectURL()}
                    alt="Logo"
                    className="h-16 w-16 rounded-lg object-cover border"
                  />
                )}
                <div className="flex-1">
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mensagem WhatsApp</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="templateMsg">Template de Mensagem</Label>
              <Textarea
                id="templateMsg"
                value={formData.templateMsg}
                onChange={(e) => setFormData({ ...formData, templateMsg: e.target.value })}
                placeholder="Olá {customerName}, seu aparelho está pronto! OS: {osNumber}"
                rows={4}
              />
              <p className="text-xs text-muted-foreground">
                Variáveis disponíveis: {'{customerName}'}, {'{osNumber}'}, {'{total}'}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saveSettings.isPending}>
            {saveSettings.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              'Salvar Configurações'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
