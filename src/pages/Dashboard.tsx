import { useState, useEffect } from 'react';
import { LivingAppsService } from '@/services/livingAppsService';
import type { Notiz } from '@/types/app';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  PlusCircle,
  StickyNote,
  Star,
  Calendar,
  AlertCircle,
  Loader2,
  Filter,
  X,
} from 'lucide-react';

export default function Dashboard() {
  // State Management
  const [notizen, setNotizen] = useState<Notiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterWichtig, setFilterWichtig] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    titel: '',
    inhalt: '',
    datum: format(new Date(), 'yyyy-MM-dd'),
    wichtig: false,
  });

  // Daten laden
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const data = await LivingAppsService.getNotiz();
      // Sortiere nach Datum (neueste zuerst)
      const sortedData = data.sort((a, b) => {
        const dateA = a.fields.datum ? new Date(a.fields.datum).getTime() : 0;
        const dateB = b.fields.datum ? new Date(b.fields.datum).getTime() : 0;
        return dateB - dateA;
      });
      setNotizen(sortedData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Fehler beim Laden der Daten'
      );
    } finally {
      setLoading(false);
    }
  }

  // KPI Berechnungen
  const gesamtNotizen = notizen.length;
  const wichtigeNotizen = notizen.filter((n) => n.fields.wichtig).length;
  const neuesteNotizen = notizen.slice(0, 5).length;

  // Gefilterte Notizen
  const gefilterte = filterWichtig
    ? notizen.filter((n) => n.fields.wichtig)
    : notizen;

  // Form Handler
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
      await LivingAppsService.createNotizEntry({
        titel: formData.titel || undefined,
        inhalt: formData.inhalt || undefined,
        datum: formData.datum || undefined,
        wichtig: formData.wichtig,
      });

      // Reset Form & Dialog
      setFormData({
        titel: '',
        inhalt: '',
        datum: format(new Date(), 'yyyy-MM-dd'),
        wichtig: false,
      });
      setIsDialogOpen(false);

      // Daten neu laden
      await loadData();
    } catch (err) {
      alert(
        `Fehler beim Speichern: ${
          err instanceof Error ? err.message : 'Unbekannter Fehler'
        }`
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-slate-600 mx-auto mb-4" />
          <p className="text-slate-600">Lade Notizen...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Fehler beim Laden:</strong> {error}
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              className="mt-2 w-full"
            >
              Erneut versuchen
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Notizzettel Dashboard
            </h1>
            <p className="text-slate-600 mt-2">
              Verwalte deine Notizen und behalte den Überblick
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <PlusCircle className="h-5 w-5" />
                Neue Notiz
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Neue Notiz erstellen</DialogTitle>
                  <DialogDescription>
                    Erstelle eine neue Notiz mit Titel, Inhalt und Datum.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="titel">Titel</Label>
                    <Input
                      id="titel"
                      value={formData.titel}
                      onChange={(e) =>
                        setFormData({ ...formData, titel: e.target.value })
                      }
                      placeholder="z.B. Einkaufsliste"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="inhalt">Notizinhalt</Label>
                    <Textarea
                      id="inhalt"
                      value={formData.inhalt}
                      onChange={(e) =>
                        setFormData({ ...formData, inhalt: e.target.value })
                      }
                      placeholder="Schreibe deine Notiz hier..."
                      rows={5}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="datum">Datum</Label>
                    <Input
                      id="datum"
                      type="date"
                      value={formData.datum}
                      onChange={(e) =>
                        setFormData({ ...formData, datum: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="wichtig"
                      checked={formData.wichtig}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          wichtig: checked === true,
                        })
                      }
                    />
                    <Label
                      htmlFor="wichtig"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Als wichtig markieren
                    </Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    disabled={isSaving}
                  >
                    Abbrechen
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Speichert...
                      </>
                    ) : (
                      'Notiz erstellen'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Gesamt Notizen
              </CardTitle>
              <StickyNote className="h-4 w-4 text-slate-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{gesamtNotizen}</div>
              <p className="text-xs text-slate-600 mt-1">
                Alle erfassten Notizen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Wichtige Notizen
              </CardTitle>
              <Star className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{wichtigeNotizen}</div>
              <p className="text-xs text-slate-600 mt-1">
                Als wichtig markiert
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Neueste Notizen
              </CardTitle>
              <Calendar className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{neuesteNotizen}</div>
              <p className="text-xs text-slate-600 mt-1">
                Top 5 aktuellste Notizen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant={filterWichtig ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterWichtig(!filterWichtig)}
            className="gap-2"
          >
            {filterWichtig ? (
              <>
                <X className="h-4 w-4" />
                Filter entfernen
              </>
            ) : (
              <>
                <Filter className="h-4 w-4" />
                Nur wichtige Notizen
              </>
            )}
          </Button>
          <span className="text-sm text-slate-600">
            {gefilterte.length} von {gesamtNotizen} Notizen
          </span>
        </div>

        {/* Notizen Liste */}
        <Card>
          <CardHeader>
            <CardTitle>Notizen Übersicht</CardTitle>
            <CardDescription>
              {filterWichtig
                ? 'Zeige nur wichtige Notizen'
                : 'Alle deine Notizen auf einen Blick'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {gefilterte.length === 0 ? (
              <div className="text-center py-12">
                <StickyNote className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {filterWichtig
                    ? 'Keine wichtigen Notizen'
                    : 'Keine Notizen vorhanden'}
                </h3>
                <p className="text-slate-600 mb-4">
                  {filterWichtig
                    ? 'Du hast noch keine Notizen als wichtig markiert.'
                    : 'Erstelle deine erste Notiz mit dem Button oben.'}
                </p>
                {filterWichtig && (
                  <Button
                    variant="outline"
                    onClick={() => setFilterWichtig(false)}
                  >
                    Alle Notizen anzeigen
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {gefilterte.map((notiz) => (
                  <Card
                    key={notiz.record_id}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            {notiz.fields.titel || 'Ohne Titel'}
                            {notiz.fields.wichtig && (
                              <Badge
                                variant="secondary"
                                className="bg-amber-100 text-amber-800 hover:bg-amber-100"
                              >
                                <Star className="h-3 w-3 mr-1 fill-amber-500 text-amber-500" />
                                Wichtig
                              </Badge>
                            )}
                          </CardTitle>
                          {notiz.fields.datum && (
                            <CardDescription className="flex items-center gap-1 mt-1">
                              <Calendar className="h-3 w-3" />
                              {format(
                                new Date(notiz.fields.datum),
                                'dd. MMMM yyyy',
                                { locale: de }
                              )}
                            </CardDescription>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    {notiz.fields.inhalt && (
                      <CardContent>
                        <p className="text-slate-700 whitespace-pre-wrap">
                          {notiz.fields.inhalt}
                        </p>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
