// UI translations. English is the source language of the code; each row below is
// en|de|es|fr|it|pt|tr|pl|ru|nl. To add a language: append a column, a code and a name.
(() => {
  const LANGS = { en: 'English', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', tr: 'Türkçe', pl: 'Polski', ru: 'Русский', nl: 'Nederlands' };
  const LOCALES = { en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-PT', tr: 'tr-TR', pl: 'pl-PL', ru: 'ru-RU', nl: 'nl-NL' };
  const ROWS = `
Message|Nachricht|Mensaje|Message|Messaggio|Mensagem|Mesaj|Wiadomość|Сообщение|Bericht
Download finished – click to show|Download fertig – klicken zum Anzeigen|Descarga lista: clic para ver|Téléchargement terminé – cliquer pour afficher|Download completato – clicca per vedere|Download concluído – clique para mostrar|İndirme bitti – göstermek için tıkla|Pobrano – kliknij, aby pokazać|Загрузка завершена – нажмите, чтобы показать|Download klaar – klik om te tonen
Dynamic Island – Settings|Dynamic Island – Einstellungen|Dynamic Island – Ajustes|Dynamic Island – Réglages|Dynamic Island – Impostazioni|Dynamic Island – Definições|Dynamic Island – Ayarlar|Dynamic Island – Ustawienia|Dynamic Island – Настройки|Dynamic Island – Instellingen
Time for a break ☕|Zeit für eine Pause ☕|Hora de una pausa ☕|C’est l’heure d’une pause ☕|È ora di una pausa ☕|Hora de uma pausa ☕|Mola zamanı ☕|Czas na przerwę ☕|Пора сделать перерыв ☕|Tijd voor een pauze ☕
You have been sitting for|Du sitzt seit|Llevas sentado|Vous êtes assis depuis|Sei seduto da|Está sentado há|Oturma süren:|Siedzisz już|Вы сидите уже|Je zit al
minutes at the PC. Stand up for a moment!|Minuten am PC. Kurz aufstehen!|minutos ante el PC. ¡Levántate un momento!|minutes devant le PC. Levez-vous un instant !|minuti al PC. Alzati un attimo!|minutos ao PC. Levante-se um pouco!|dakika (PC başında). Biraz ayağa kalk!|minut przy komputerze. Wstań na chwilę!|минут за ПК. Встаньте ненадолго!|minuten achter de pc. Sta even op!
Update installed ✨|Update installiert ✨|Actualización instalada ✨|Mise à jour installée ✨|Aggiornamento installato ✨|Atualização instalada ✨|Güncelleme yüklendi ✨|Zainstalowano aktualizację ✨|Обновление установлено ✨|Update geïnstalleerd ✨
– new settings, profiles and shortcuts|– neue Einstellungen, Profile und Tastenkürzel|– nuevos ajustes, perfiles y atajos|– nouveaux réglages, profils et raccourcis|– nuove impostazioni, profili e scorciatoie|– novas definições, perfis e atalhos|– yeni ayarlar, profiller ve kısayollar|– nowe ustawienia, profile i skróty|– новые настройки, профили и горячие клавиши|– nieuwe instellingen, profielen en sneltoetsen
Display|Bildschirm|Pantalla|Écran|Schermo|Ecrã|Ekran|Ekran|Экран|Scherm
Show or hide the island|Insel zeigen oder schließen|Mostrar u ocultar la isla|Afficher ou masquer l’île|Mostra o nascondi l’isola|Mostrar ou ocultar a ilha|Adayı göster/gizle|Pokaż lub ukryj wyspę|Показать или скрыть остров|Eiland tonen of verbergen
Mute message banners|Nachrichten-Banner stumm|Silenciar avisos|Couper les bannières|Silenzia i banner|Silenciar avisos|Bildirim afişlerini sustur|Wycisz banery|Отключить баннеры|Meldingsbanners dempen
Reset position|Position zurücksetzen|Restablecer posición|Réinitialiser la position|Ripristina posizione|Repor posição|Konumu sıfırla|Resetuj położenie|Сбросить положение|Positie herstellen
Settings|Einstellungen|Ajustes|Réglages|Impostazioni|Definições|Ayarlar|Ustawienia|Настройки|Instellingen
Open log folder|Protokoll-Ordner öffnen|Abrir carpeta de registros|Ouvrir le dossier des journaux|Apri cartella dei log|Abrir pasta de registos|Günlük klasörünü aç|Otwórz folder logów|Открыть папку журналов|Logmap openen
Quit|Beenden|Salir|Quitter|Esci|Sair|Çıkış|Zakończ|Выход|Afsluiten
Still empty|Noch leer|Aún vacío|Encore vide|Ancora vuoto|Ainda vazio|Henüz boş|Jeszcze pusto|Пока пусто|Nog leeg
No app is playing sound right now|Gerade spielt kein Programm Ton|Ninguna app está reproduciendo sonido|Aucune application n’émet de son|Nessuna app sta riproducendo audio|Nenhuma app está a tocar som|Şu an ses çalan uygulama yok|Żaden program nie odtwarza dźwięku|Сейчас ничего не воспроизводится|Er speelt nu geen app geluid
h|Std|h|h|h|h|sa|godz.|ч|u
Today:|Heute:|Hoy:|Aujourd’hui :|Oggi:|Hoje:|Bugün:|Dziś:|Сегодня:|Vandaag:
Today: nothing counted yet|Heute: noch nichts gezählt|Hoy: aún no hay datos|Aujourd’hui : rien pour l’instant|Oggi: ancora nessun dato|Hoje: ainda sem dados|Bugün: henüz veri yok|Dziś: brak danych|Сегодня: пока нет данных|Vandaag: nog niets geteld
Last 7 days:|Letzte 7 Tage:|Últimos 7 días:|7 derniers jours :|Ultimi 7 giorni:|Últimos 7 dias:|Son 7 gün:|Ostatnie 7 dni:|Последние 7 дней:|Laatste 7 dagen:
Tokyo|Tokio|Tokio|Tokyo|Tokyo|Tóquio|Tokyo|Tokio|Токио|Tokio
New Year|Neujahr|Año Nuevo|Nouvel An|Capodanno|Ano Novo|Yılbaşı|Nowy Rok|Новый год|Nieuwjaar
Countdown to|Countdown bis|Cuenta atrás para|Compte à rebours jusqu’à|Conto alla rovescia per|Contagem para|Geri sayım:|Odliczanie do|Отсчёт до|Aftellen tot
days|Tage|días|jours|giorni|dias|gün|dni|дн.|dagen
Event|Termin|Cita|Rendez-vous|Evento|Evento|Etkinlik|Termin|Событие|Afspraak
💧 Drink|💧 Trinken|💧 Beber|💧 Boire|💧 Bere|💧 Beber|💧 Su iç|💧 Picie|💧 Вода|💧 Drinken
Drink a glass of water|Trink ein Glas Wasser|Bebe un vaso de agua|Buvez un verre d’eau|Bevi un bicchiere d’acqua|Beba um copo de água|Bir bardak su iç|Wypij szklankę wody|Выпейте стакан воды|Drink een glas water
👀 Eyes|👀 Augen|👀 Ojos|👀 Yeux|👀 Occhi|👀 Olhos|👀 Gözler|👀 Oczy|👀 Глаза|👀 Ogen
Look into the distance for 20 seconds|Schau 20 Sekunden in die Ferne|Mira a lo lejos 20 segundos|Regardez au loin 20 secondes|Guarda lontano per 20 secondi|Olhe para longe 20 segundos|20 saniye uzağa bak|Patrz w dal przez 20 sekund|Смотрите вдаль 20 секунд|Kijk 20 seconden in de verte
🧍 Move|🧍 Bewegen|🧍 Moverse|🧍 Bouger|🧍 Muoversi|🧍 Mexer|🧍 Hareket|🧍 Ruch|🧍 Разминка|🧍 Bewegen
Get up and stretch|Steh kurz auf und streck dich|Levántate y estírate|Levez-vous et étirez-vous|Alzati e stiracchiati|Levante-se e alongue|Kalk ve esne|Wstań i się przeciągnij|Встаньте и потянитесь|Sta even op en rek je uit
No color picked yet|Noch keine Farbe aufgenommen|Aún no has capturado colores|Aucune couleur capturée|Nessun colore prelevato|Nenhuma cor capturada|Henüz renk alınmadı|Nie pobrano jeszcze koloru|Цвет ещё не выбран|Nog geen kleur gekozen
Copied:|Kopiert:|Copiado:|Copié :|Copiato:|Copiado:|Kopyalandı:|Skopiowano:|Скопировано:|Gekopieerd:
Hold the mouse over a color …|Maus auf die Farbe halten …|Pon el ratón sobre un color …|Placez la souris sur une couleur …|Tieni il mouse sul colore …|Coloque o rato sobre a cor …|Fareyi rengin üzerinde tut …|Najedź myszą na kolor …|Наведите мышь на цвет …|Houd de muis op de kleur …
Color in|Farbe in|Color en|Couleur dans|Colore tra|Cor em|Renk alınıyor:|Kolor za|Цвет через|Kleur over
🎨 Pick color|🎨 Farbe aufnehmen|🎨 Capturar color|🎨 Capturer une couleur|🎨 Preleva colore|🎨 Capturar cor|🎨 Renk al|🎨 Pobierz kolor|🎨 Взять цвет|🎨 Kleur kiezen
Capture not possible|Aufnahme nicht möglich|No se puede capturar|Capture impossible|Impossibile prelevare|Não é possível capturar|Alınamadı|Nie można pobrać|Не удалось захватить|Opnemen niet mogelijk
Points|Punkte|Puntos|Points|Punti|Pontos|Puan|Punkty|Очки|Punten
· Best|· Rekord|· Récord|· Record|· Record|· Recorde|· Rekor|· Rekord|· Рекорд|· Record
Start|Start|Inicio|Accueil|Home|Início|Başlat|Start|Главная|Start
Game over:|Vorbei:|Fin:|Terminé :|Fine:|Fim:|Bitti:|Koniec:|Конец:|Voorbij:
You win! 🎉|Du gewinnst! 🎉|¡Ganas! 🎉|Gagné ! 🎉|Hai vinto! 🎉|Ganhou! 🎉|Kazandın! 🎉|Wygrywasz! 🎉|Вы выиграли! 🎉|Je wint! 🎉
Computer wins|Computer gewinnt|Gana el ordenador|L’ordinateur gagne|Vince il computer|O computador ganha|Bilgisayar kazandı|Wygrywa komputer|Победил компьютер|Computer wint
Draw|Unentschieden|Empate|Égalité|Pareggio|Empate|Berabere|Remis|Ничья|Gelijkspel
You are X|Du bist X|Eres la X|Vous êtes X|Sei la X|Você é o X|Sen X’sin|Grasz X|Вы — X|Jij bent X
Wait for green …|Warte auf Grün …|Espera el verde …|Attendez le vert …|Aspetta il verde …|Espere o verde …|Yeşili bekle …|Czekaj na zielone …|Ждите зелёный …|Wacht op groen …
CLICK!|KLICK!|¡CLIC!|CLIQUEZ !|CLICCA!|CLIQUE!|TIKLA!|KLIKAJ!|ЖМИ!|KLIK!
ms · again|ms · nochmal|ms · otra vez|ms · rejouer|ms · ancora|ms · de novo|ms · tekrar|ms · jeszcze raz|мс · ещё раз|ms · nog eens
Too early! · again|Zu früh! · nochmal|¡Muy pronto! · otra vez|Trop tôt ! · rejouer|Troppo presto! · ancora|Cedo demais! · de novo|Erken! · tekrar|Za wcześnie! · jeszcze raz|Рано! · ещё раз|Te vroeg! · nog eens
Unlocked|Entsperrt|Desbloqueado|Déverrouillé|Sbloccato|Desbloqueado|Kilit açıldı|Odblokowano|Разблокировано|Ontgrendeld
Do not disturb on|Ruhemodus an|Modo silencio activado|Mode silencieux activé|Silenzioso attivo|Modo silencioso ligado|Sessiz mod açık|Tryb cichy włączony|Тихий режим включён|Stille modus aan
Do not disturb off|Ruhemodus aus|Modo silencio desactivado|Mode silencieux désactivé|Silenzioso disattivo|Modo silencioso desligado|Sessiz mod kapalı|Tryb cichy wyłączony|Тихий режим выключен|Stille modus uit
Looking for apps …|Suche Programme …|Buscando programas …|Recherche des programmes …|Ricerca programmi …|A procurar programas …|Programlar aranıyor …|Szukanie programów …|Поиск программ …|Programma’s zoeken …
Health|Gesundheit|Salud|Santé|Salute|Saúde|Sağlık|Zdrowie|Здоровье|Gezondheid
Happy New Year!|Frohes neues Jahr!|¡Feliz Año Nuevo!|Bonne année !|Buon anno!|Feliz Ano Novo!|Mutlu yıllar!|Szczęśliwego Nowego Roku!|С Новым годом!|Gelukkig nieuwjaar!
The countdown is over|Der Countdown ist abgelaufen|La cuenta atrás ha terminado|Le compte à rebours est terminé|Il conto alla rovescia è finito|A contagem terminou|Geri sayım bitti|Odliczanie zakończone|Отсчёт окончен|Het aftellen is voorbij
Island|Insel|Isla|Île|Isola|Ilha|Ada|Wyspa|Остров|Eiland
Calendar|Kalender|Calendario|Calendrier|Calendario|Calendário|Takvim|Kalendarz|Календарь|Agenda
Notes|Notizen|Notas|Notes|Note|Notas|Notlar|Notatki|Заметки|Notities
Tasks|Aufgaben|Tareas|Tâches|Attività|Tarefas|Görevler|Zadania|Задачи|Taken
Reminders|Erinnern|Recordatorios|Rappels|Promemoria|Lembretes|Anımsatıcılar|Przypomnienia|Напоминания|Herinneringen
Calculator|Rechner|Calculadora|Calculatrice|Calcolatrice|Calculadora|Hesap makinesi|Kalkulator|Калькулятор|Rekenmachine
Clipboard|Zwischenablage|Portapapeles|Presse-papiers|Appunti|Área de transferência|Pano|Schowek|Буфер обмена|Klembord
Shelf|Ablage|Estante|Étagère|Ripiano|Prateleira|Raf|Półka|Полка|Plank
Focus|Fokus|Concentración|Concentration|Concentrazione|Foco|Odak|Skupienie|Фокус|Focus
Favorites|Favoriten|Favoritos|Favoris|Preferiti|Favoritos|Favoriler|Ulubione|Избранное|Favorieten
Actions|Aktionen|Acciones|Actions|Azioni|Ações|Eylemler|Akcje|Действия|Acties
Color picker|Pipette|Cuentagotas|Pipette|Contagocce|Conta-gotas|Damlalık|Pipeta|Пипетка|Pipet
World clock|Weltuhr|Reloj mundial|Horloges du monde|Orologio mondiale|Relógio mundial|Dünya saati|Zegar światowy|Мировые часы|Wereldklok
Screen time|Bildschirmzeit|Tiempo de pantalla|Temps d’écran|Tempo di utilizzo|Tempo de ecrã|Ekran süresi|Czas przed ekranem|Экранное время|Schermtijd
System|System|Sistema|Système|Sistema|Sistema|Sistem|System|Система|Systeem
Games|Spiele|Juegos|Jeux|Giochi|Jogos|Oyunlar|Gry|Игры|Spellen
Random|Zufall|Azar|Hasard|Casuale|Sorteio|Rastgele|Losowanie|Случайное|Toeval
Add reminder|Erinnerung anlegen|Crear recordatorio|Créer un rappel|Crea promemoria|Criar lembrete|Anımsatıcı ekle|Dodaj przypomnienie|Добавить напоминание|Herinnering maken
Add task|Aufgabe anlegen|Crear tarea|Créer une tâche|Crea attività|Criar tarefa|Görev ekle|Dodaj zadanie|Добавить задачу|Taak maken
Mic off|Mikro stumm|Silenciar micro|Couper le micro|Microfono off|Silenciar micro|Mikrofonu kapat|Wycisz mikrofon|Выкл. микрофон|Microfoon uit
Sound off|Ton stumm|Sin sonido|Son coupé|Audio off|Som desligado|Ses kapalı|Dźwięk wyciszony|Звук выключен|Geluid uit
Task view|Fensterübersicht|Vista de tareas|Vue des tâches|Visualizzazione attività|Vista de tarefas|Görev görünümü|Widok zadań|Представление задач|Taakweergave
Screen off|Bildschirm aus|Apagar pantalla|Éteindre l’écran|Spegni schermo|Desligar ecrã|Ekranı kapat|Wyłącz ekran|Выключить экран|Scherm uit
All done 🎉|Alles erledigt 🎉|Todo hecho 🎉|Tout est fait 🎉|Tutto fatto 🎉|Tudo feito 🎉|Hepsi tamam 🎉|Wszystko zrobione 🎉|Всё сделано 🎉|Alles klaar 🎉
No reminders|Keine Erinnerungen|Sin recordatorios|Aucun rappel|Nessun promemoria|Sem lembretes|Anımsatıcı yok|Brak przypomnień|Нет напоминаний|Geen herinneringen
Time like 14:30 or 10 (minutes)|Zeit wie 14:30 oder 10 (Minuten)|Hora como 14:30 o 10 (minutos)|Heure comme 14:30 ou 10 (minutes)|Orario come 14:30 o 10 (minuti)|Hora como 14:30 ou 10 (minutos)|14:30 gibi saat veya 10 (dakika)|Godzina np. 14:30 lub 10 (minut)|Время, напр. 14:30 или 10 (минут)|Tijd zoals 14:30 of 10 (minuten)
Reminder|Erinnerung|Recordatorio|Rappel|Promemoria|Lembrete|Anımsatıcı|Przypomnienie|Напоминание|Herinnering
🍅 Focus|🍅 Konzentration|🍅 Concentración|🍅 Concentration|🍅 Concentrazione|🍅 Foco|🍅 Odak|🍅 Skupienie|🍅 Фокус|🍅 Focus
☕ Break|☕ Pause|☕ Pausa|☕ Pause|☕ Pausa|☕ Pausa|☕ Mola|☕ Przerwa|☕ Перерыв|☕ Pauze
· Round|· Runde|· Ronda|· Tour|· Turno|· Ronda|· Tur|· Runda|· Раунд|· Ronde
Start focus|Fokus starten|Iniciar concentración|Démarrer|Avvia concentrazione|Iniciar foco|Odaklanmayı başlat|Rozpocznij|Начать фокус|Focus starten
🪙 Heads|🪙 Kopf|🪙 Cara|🪙 Face|🪙 Testa|🪙 Cara|🪙 Tura|🪙 Orzeł|🪙 Орёл|🪙 Kop
🪙 Tails|🪙 Zahl|🪙 Cruz|🪙 Pile|🪙 Croce|🪙 Coroa|🪙 Yazı|🪙 Reszka|🪙 Решка|🪙 Munt
🔑 Copied|🔑 Kopiert|🔑 Copiado|🔑 Copié|🔑 Copiato|🔑 Copiado|🔑 Kopyalandı|🔑 Skopiowano|🔑 Скопировано|🔑 Gekopieerd
Drag files here|Dateien hier hineinziehen|Arrastra archivos aquí|Glissez des fichiers ici|Trascina qui i file|Arraste ficheiros para aqui|Dosyaları buraya sürükle|Przeciągnij tu pliki|Перетащите файлы сюда|Sleep bestanden hierheen
No internet|Kein Internet|Sin internet|Pas d’internet|Niente internet|Sem internet|İnternet yok|Brak internetu|Нет интернета|Geen internet
Back online|Wieder online|De nuevo en línea|De nouveau en ligne|Di nuovo online|Novamente online|Tekrar çevrimiçi|Znów online|Снова в сети|Weer online
Copied|Kopiert|Copiado|Copié|Copiato|Copiado|Kopyalandı|Skopiowano|Скопировано|Gekopieerd
Microphone muted|Mikrofon stumm|Micrófono silenciado|Micro coupé|Microfono disattivato|Microfone silenciado|Mikrofon kapalı|Mikrofon wyciszony|Микрофон выключен|Microfoon gedempt
Microphone on|Mikrofon an|Micrófono activado|Micro activé|Microfono attivo|Microfone ligado|Mikrofon açık|Mikrofon włączony|Микрофон включён|Microfoon aan
Reminder ·|Erinnerung ·|Recordatorio ·|Rappel ·|Promemoria ·|Lembrete ·|Anımsatıcı ·|Przypomnienie ·|Напоминание ·|Herinnering ·
Break!|Pause!|¡Pausa!|Pause !|Pausa!|Pausa!|Mola!|Przerwa!|Перерыв!|Pauze!
Back to work|Weiter gehts|Seguimos|C’est reparti|Si riparte|Vamos continuar|Devam|Wracamy do pracy|Продолжаем|Verder gaan
Copy|Kopieren|Copiar|Copier|Copia|Copiar|Kopyala|Kopiuj|Копировать|Kopiëren
View|Ansicht|Vista|Vue|Vista|Vista|Görünüm|Widok|Вид|Weergave
Favorite|Favorit|Favorito|Favori|Preferito|Favorito|Favori|Ulubione|Избранное|Favoriet
“ – search the web|“ im Web suchen|“ – buscar en la web|“ – chercher sur le web|“ – cerca sul web|“ – pesquisar na web|“ – web’de ara|“ – szukaj w sieci|“ – искать в интернете|“ – op het web zoeken
Saved to Pictures|In Bilder gespeichert|Guardado en Imágenes|Enregistré dans Images|Salvato in Immagini|Guardado em Imagens|Resimler’e kaydedildi|Zapisano w Obrazach|Сохранено в «Изображения»|Opgeslagen in Afbeeldingen
Show all|Alles anzeigen|Mostrar todo|Tout afficher|Mostra tutto|Mostrar tudo|Tümünü göster|Pokaż wszystko|Показать всё|Alles tonen
Done!|Fertig!|¡Listo!|Terminé !|Fatto!|Concluído!|Bitti!|Gotowe!|Готово!|Klaar!
Call|Anruf|Llamada|Appel|Chiamata|Chamada|Arama|Połączenie|Звонок|Gesprek
no timing|ohne Zeitangaben|sin tiempos|sans minutage|senza tempi|sem tempos|zamanlamasız|bez czasów|без меток времени|zonder tijden
other version|andere Fassung|otra versión|autre version|altra versione|outra versão|başka sürüm|inna wersja|другая версия|andere versie
words estimated|Wörter geschätzt|palabras estimadas|mots estimés|parole stimate|palavras estimadas|kelimeler tahmini|słowa szacowane|слова примерно|woorden geschat
Lyrics are turned off|Liedtext ist ausgeschaltet|La letra está desactivada|Les paroles sont désactivées|Testo disattivato|Letras desativadas|Şarkı sözleri kapalı|Teksty są wyłączone|Текст песен выключен|Songteksten staan uit
Searching for lyrics …|Liedtext wird gesucht …|Buscando letra …|Recherche des paroles …|Ricerca del testo …|A procurar letra …|Sözler aranıyor …|Szukanie tekstu …|Поиск текста …|Songtekst zoeken …
No lyrics found|Kein Liedtext gefunden|No se encontró letra|Aucune parole trouvée|Testo non trovato|Letra não encontrada|Söz bulunamadı|Nie znaleziono tekstu|Текст не найден|Geen songtekst gevonden
Timer|Timer|Temporizador|Minuteur|Timer|Temporizador|Zamanlayıcı|Minutnik|Таймер|Timer
Save|Speichern|Guardar|Enregistrer|Salva|Guardar|Kaydet|Zapisz|Сохранить|Opslaan
Hello|Hallo|Hola|Bonjour|Ciao|Olá|Merhaba|Cześć|Привет|Hallo
Nothing playing|Keine Wiedergabe|Sin reproducción|Aucune lecture|Nessuna riproduzione|Nada a tocar|Çalan yok|Nic nie gra|Ничего не играет|Niets speelt af
Up next|Als Nächstes|A continuación|À suivre|In programma|A seguir|Sıradaki|Następne|Далее|Hierna
Play some music or a video|Starte Musik oder ein Video|Pon música o un vídeo|Lancez de la musique ou une vidéo|Avvia musica o un video|Toque música ou um vídeo|Müzik veya video başlat|Włącz muzykę lub wideo|Включите музыку или видео|Start muziek of een video
Lyrics earlier|Text früher|Letra antes|Paroles plus tôt|Testo prima|Letra mais cedo|Sözler erken|Tekst wcześniej|Текст раньше|Tekst eerder
Lyrics later|Text später|Letra después|Paroles plus tard|Testo dopo|Letra mais tarde|Sözler geç|Tekst później|Текст позже|Tekst later
Loading …|Lädt …|Cargando …|Chargement …|Caricamento …|A carregar …|Yükleniyor …|Ładowanie …|Загрузка …|Laden …
Click to copy|Klicken zum Kopieren|Clic para copiar|Cliquer pour copier|Clicca per copiare|Clique para copiar|Kopyalamak için tıkla|Kliknij, aby skopiować|Нажмите, чтобы скопировать|Klik om te kopiëren
Clear|Leeren|Vaciar|Vider|Svuota|Limpar|Temizle|Wyczyść|Очистить|Wissen
Nothing copied yet|Noch nichts kopiert|Aún no has copiado nada|Rien de copié|Ancora nulla copiato|Ainda nada copiado|Henüz kopya yok|Nic nie skopiowano|Ничего не скопировано|Nog niets gekopieerd
Today|Heute|Hoy|Aujourd’hui|Oggi|Hoje|Bugün|Dziś|Сегодня|Vandaag
Upcoming|Demnächst|Próximamente|À venir|In arrivo|Em breve|Yaklaşan|Nadchodzące|Скоро|Binnenkort
Network|Netz|Red|Réseau|Rete|Rede|Ağ|Sieć|Сеть|Netwerk
Uptime|Laufzeit|Tiempo activo|Activité|Tempo attivo|Tempo ativo|Çalışma süresi|Czas pracy|Время работы|Actief
🪙 Coin|🪙 Münze|🪙 Moneda|🪙 Pièce|🪙 Moneta|🪙 Moeda|🪙 Para|🪙 Moneta|🪙 Монета|🪙 Munt
🎲 Dice|🎲 Würfel|🎲 Dado|🎲 Dé|🎲 Dado|🎲 Dado|🎲 Zar|🎲 Kostka|🎲 Кубик|🎲 Dobbelsteen
🔑 Copy password|🔑 Passwort kopieren|🔑 Copiar contraseña|🔑 Copier un mot de passe|🔑 Copia password|🔑 Copiar palavra-passe|🔑 Parola kopyala|🔑 Kopiuj hasło|🔑 Копировать пароль|🔑 Wachtwoord kopiëren
＋ Program|＋ Programm|＋ Programa|＋ Programme|＋ Programma|＋ Programa|＋ Program|＋ Program|＋ Программа|＋ Programma
⚡ Reaction|⚡ Reaktion|⚡ Reflejos|⚡ Réflexes|⚡ Riflessi|⚡ Reflexos|⚡ Tepki|⚡ Refleks|⚡ Реакция|⚡ Reactie
Arrow keys|Pfeiltasten|Flechas|Flèches|Frecce|Setas|Ok tuşları|Strzałki|Стрелки|Pijltjes
Click to start|Klicken zum Start|Clic para empezar|Cliquer pour commencer|Clicca per iniziare|Clique para começar|Başlamak için tıkla|Kliknij, aby zacząć|Нажмите для старта|Klik om te starten
Drag to drop, click to open|Ziehen zum Ablegen, anklicken zum Öffnen|Arrastra para soltar, clic para abrir|Glisser pour déposer, cliquer pour ouvrir|Trascina per lasciare, clicca per aprire|Arraste para largar, clique para abrir|Bırakmak için sürükle, açmak için tıkla|Przeciągnij, aby upuścić; kliknij, aby otworzyć|Перетащите, чтобы положить; нажмите, чтобы открыть|Sleep om neer te leggen, klik om te openen
＋ File|＋ Datei|＋ Archivo|＋ Fichier|＋ File|＋ Ficheiro|＋ Dosya|＋ Plik|＋ Файл|＋ Bestand
Missed app messages|Verpasste App-Nachrichten|Mensajes perdidos|Messages manqués|Messaggi persi|Mensagens perdidas|Kaçırılan bildirimler|Pominięte wiadomości|Пропущенные сообщения|Gemiste berichten
No messages|Keine Nachrichten|No hay mensajes|Aucun message|Nessun messaggio|Sem mensagens|Mesaj yok|Brak wiadomości|Нет сообщений|Geen berichten
Welcome!|Willkommen!|¡Bienvenido!|Bienvenue !|Benvenuto!|Bem-vindo!|Hoş geldin!|Witaj!|Добро пожаловать!|Welkom!
Drag the pill to move it.|Zieh die Pille, um sie zu verschieben.|Arrastra la píldora para moverla.|Faites glisser la pilule pour la déplacer.|Trascina la pillola per spostarla.|Arraste a pílula para a mover.|Taşımak için hapı sürükle.|Przeciągnij pigułkę, aby ją przesunąć.|Перетащите капсулу, чтобы переместить.|Sleep de pil om te verplaatsen.
Ctrl+Alt+I|Strg+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I|Ctrl+Alt+I
opens it anywhere, the gear opens the settings.|öffnet sie überall, das Zahnrad die Einstellungen.|la abre en cualquier sitio; el engranaje, los ajustes.|l’ouvre partout, la roue ouvre les réglages.|la apre ovunque, l’ingranaggio apre le impostazioni.|abre-a em qualquer lugar; a engrenagem, as definições.|her yerde açar, dişli ayarları açar.|otwiera ją wszędzie, a koło zębate ustawienia.|открывает его везде, шестерёнка — настройки.|opent hem overal, het tandwiel de instellingen.
Cancel|Abbrechen|Cancelar|Annuler|Annulla|Cancelar|İptal|Anuluj|Отмена|Annuleren
One more minute|Eine Minute mehr|Un minuto más|Une minute de plus|Un minuto in più|Mais um minuto|Bir dakika daha|Jeszcze minuta|Ещё минуту|Nog een minuut
Back|Zurück|Atrás|Retour|Indietro|Voltar|Geri|Wstecz|Назад|Terug
Search (Ctrl+Alt+Space)|Suchen (Strg+Alt+Leertaste)|Buscar (Ctrl+Alt+Espacio)|Rechercher (Ctrl+Alt+Espace)|Cerca (Ctrl+Alt+Spazio)|Pesquisar (Ctrl+Alt+Espaço)|Ara (Ctrl+Alt+Boşluk)|Szukaj (Ctrl+Alt+Spacja)|Поиск (Ctrl+Alt+Пробел)|Zoeken (Ctrl+Alt+Spatie)
Find apps, calculate or search the web|App suchen, rechnen oder im Web suchen|Busca apps, calcula o busca en la web|Chercher une app, calculer ou le web|Cerca app, calcola o cerca sul web|Procure apps, calcule ou pesquise na web|Uygulama ara, hesapla veya web’de ara|Szukaj aplikacji, licz lub przeszukaj sieć|Найти приложение, посчитать или искать в сети|Zoek apps, reken of zoek op het web
Volume|Lautstärke|Volumen|Volume|Volume|Volume|Ses düzeyi|Głośność|Громкость|Volume
Note …|Notiz …|Nota …|Note …|Nota …|Nota …|Not …|Notatka …|Заметка …|Notitie …
e.g. 12.5 * (3 + 4)|z. B. 12,5 * (3 + 4)|p. ej. 12,5 * (3 + 4)|p. ex. 12,5 * (3 + 4)|es. 12,5 * (3 + 4)|ex. 12,5 * (3 + 4)|örn. 12,5 * (3 + 4)|np. 12,5 * (3 + 4)|напр. 12,5 * (3 + 4)|bijv. 12,5 * (3 + 4)
New task + Enter|Neue Aufgabe + Enter|Nueva tarea + Enter|Nouvelle tâche + Entrée|Nuova attività + Invio|Nova tarefa + Enter|Yeni görev + Enter|Nowe zadanie + Enter|Новая задача + Enter|Nieuwe taak + Enter
Remind you of what?|Woran erinnern?|¿Qué te recuerdo?|Quoi vous rappeler ?|Cosa ricordare?|Lembrar o quê?|Neyi hatırlatayım?|O czym przypomnieć?|О чём напомнить?|Waaraan herinneren?
14:30 or min.|14:30 oder Min.|14:30 o min.|14:30 ou min.|14:30 o min.|14:30 ou min.|14:30 veya dk.|14:30 lub min.|14:30 или мин.|14:30 of min.
Website + Enter, e.g. youtube.com|Webseite + Enter, z. B. youtube.com|Web + Enter, p. ej. youtube.com|Site + Entrée, p. ex. youtube.com|Sito + Invio, es. youtube.com|Site + Enter, ex. youtube.com|Site + Enter, örn. youtube.com|Strona + Enter, np. youtube.com|Сайт + Enter, напр. youtube.com|Website + Enter, bijv. youtube.com
Name, e.g. Holiday|Name, z. B. Urlaub|Nombre, p. ej. Vacaciones|Nom, p. ex. Vacances|Nome, es. Vacanze|Nome, ex. Férias|Ad, örn. Tatil|Nazwa, np. Urlop|Название, напр. Отпуск|Naam, bijv. Vakantie
Quick note …|Schnelle Notiz …|Nota rápida …|Note rapide …|Nota veloce …|Nota rápida …|Hızlı not …|Szybka notatka …|Быстрая заметка …|Snelle notitie …
Wi-Fi|WLAN|Wi-Fi|Wi-Fi|Wi-Fi|Wi-Fi|Wi-Fi|Wi-Fi|Wi-Fi|Wifi
Do not disturb|Nicht stören|No molestar|Ne pas déranger|Non disturbare|Não incomodar|Rahatsız etme|Nie przeszkadzać|Не беспокоить|Niet storen
Theme|Design|Tema|Thème|Tema|Tema|Tema|Motyw|Тема|Thema
Display settings|Anzeige|Pantalla|Affichage|Schermo|Ecrã|Görüntü|Ekran|Дисплей|Beeldscherm
Sound|Ton|Sonido|Son|Audio|Som|Ses|Dźwięk|Звук|Geluid
Record|Aufnahme|Grabar|Enregistrer|Registra|Gravar|Kayıt|Nagrywanie|Запись|Opnemen
Files|Dateien|Archivos|Fichiers|File|Ficheiros|Dosyalar|Pliki|Файлы|Bestanden
Task Manager|Task-Manager|Administrador|Gestionnaire|Gestione attività|Gestor|Görev Yöneticisi|Menedżer zadań|Диспетчер|Taakbeheer
Lock|Sperren|Bloquear|Verrouiller|Blocca|Bloquear|Kilitle|Zablokuj|Заблокировать|Vergrendelen
Alarm|Wecker|Alarma|Alarme|Sveglia|Alarme|Alarm|Budzik|Будильник|Wekker
Camera|Kamera|Cámara|Caméra|Fotocamera|Câmara|Kamera|Kamera|Камера|Camera
Music|Musik|Música|Musique|Musica|Música|Müzik|Muzyka|Музыка|Muziek
Weather|Wetter|Tiempo|Météo|Meteo|Tempo|Hava|Pogoda|Погода|Weer
Messages|Nachrichten|Mensajes|Messages|Messaggi|Mensagens|Mesajlar|Wiadomości|Сообщения|Berichten
Search|Suche|Buscar|Recherche|Cerca|Pesquisa|Arama|Wyszukiwanie|Поиск|Zoeken
Timer finished|Timer fertig|Temporizador terminado|Minuteur terminé|Timer scaduto|Temporizador terminado|Süre doldu|Minutnik skończył|Таймер завершён|Timer afgelopen
Good night|Gute Nacht|Buenas noches|Bonne nuit|Buonanotte|Boa noite|İyi geceler|Dobranoc|Доброй ночи|Goedenacht
Good morning|Guten Morgen|Buenos días|Bonjour|Buongiorno|Bom dia|Günaydın|Dzień dobry|Доброе утро|Goedemorgen
Good afternoon|Guten Tag|Buenas tardes|Bon après-midi|Buon pomeriggio|Boa tarde|İyi günler|Dzień dobry|Добрый день|Goedemiddag
Good evening|Guten Abend|Buenas tardes|Bonsoir|Buonasera|Boa noite|İyi akşamlar|Dobry wieczór|Добрый вечер|Goedenavond
✓ Copied|✓ Kopiert|✓ Copiado|✓ Copié|✓ Copiato|✓ Copiado|✓ Kopyalandı|✓ Skopiowano|✓ Скопировано|✓ Gekopieerd
Sunny|Klar|Despejado|Dégagé|Sereno|Limpo|Açık|Bezchmurnie|Ясно|Helder
Partly cloudy|Leicht bewölkt|Parcialmente nublado|Peu nuageux|Poco nuvoloso|Pouco nublado|Parçalı bulutlu|Lekkie zachmurzenie|Малооблачно|Licht bewolkt
Cloudy|Bewölkt|Nublado|Nuageux|Nuvoloso|Nublado|Bulutlu|Pochmurno|Облачно|Bewolkt
Fog|Nebel|Niebla|Brouillard|Nebbia|Nevoeiro|Sisli|Mgła|Туман|Mist
Rain|Regen|Lluvia|Pluie|Pioggia|Chuva|Yağmur|Deszcz|Дождь|Regen
Snow|Schnee|Nieve|Neige|Neve|Neve|Kar|Śnieg|Снег|Sneeuw
Showers|Schauer|Chubascos|Averses|Rovesci|Aguaceiros|Sağanak|Przelotne opady|Ливень|Buien
Snow showers|Schneeschauer|Chubascos de nieve|Averses de neige|Rovesci di neve|Aguaceiros de neve|Kar sağanağı|Przelotny śnieg|Снегопад|Sneeuwbuien
Thunderstorm|Gewitter|Tormenta|Orage|Temporale|Trovoada|Fırtına|Burza|Гроза|Onweer
Feels like|Gefühlt|Sensación|Ressenti|Percepita|Sensação|Hissedilen|Odczuwalna|Ощущается|Voelt als
Humidity|Feuchte|Humedad|Humidité|Umidità|Humidade|Nem|Wilgotność|Влажность|Vochtigheid
Wind|Wind|Viento|Vent|Vento|Vento|Rüzgâr|Wiatr|Ветер|Wind
Sun|Sonne|Sol|Soleil|Sole|Sol|Güneş|Słońce|Солнце|Zon
Now|Jetzt|Ahora|Maintenant|Ora|Agora|Şimdi|Teraz|Сейчас|Nu
Location|Standort|Ubicación|Position|Posizione|Localização|Konum|Lokalizacja|Местоположение|Locatie
Place not found|Ort nicht gefunden|Lugar no encontrado|Lieu introuvable|Luogo non trovato|Local não encontrado|Yer bulunamadı|Nie znaleziono miejsca|Место не найдено|Plaats niet gevonden
Stopwatch|Stoppuhr|Cronómetro|Chronomètre|Cronometro|Cronómetro|Kronometre|Stoper|Секундомер|Stopwatch
Stop|Stopp|Parar|Arrêter|Stop|Parar|Durdur|Stop|Стоп|Stop
Mon|Mo|Lu|Lu|Lu|Seg|Pt|Pn|Пн|Ma
Tue|Di|Ma|Ma|Ma|Ter|Sa|Wt|Вт|Di
Wed|Mi|Mi|Me|Me|Qua|Ça|Śr|Ср|Wo
Thu|Do|Ju|Je|Gi|Qui|Pe|Cz|Чт|Do
Fri|Fr|Vi|Ve|Ve|Sex|Cu|Pt|Пт|Vr
Sat|Sa|Sá|Sa|Sa|Sáb|Ct|So|Сб|Za
Sun.|So|Do|Di|Do|Dom|Pz|Nd|Вс|Zo
Nothing planned|Nichts geplant|Nada planeado|Rien de prévu|Niente in programma|Nada planeado|Plan yok|Brak planów|Нет планов|Niets gepland
Processor|Prozessor|Procesador|Processeur|Processore|Processador|İşlemci|Procesor|Процессор|Processor
Memory|Arbeitsspeicher|Memoria|Mémoire|Memoria|Memória|Bellek|Pamięć|Память|Geheugen
cores|Kerne|núcleos|cœurs|core|núcleos|çekirdek|rdzeni|ядер|kernen
d|Tg|d|j|g|d|g|d|д|d
Classic|Klassisch|Clásico|Classique|Classico|Clássico|Klasik|Klasyczne|Классика|Klassiek
Light|Hell|Claro|Clair|Chiaro|Claro|Açık tema|Jasny|Светлая|Licht
Automatic|Automatisch|Automático|Automatique|Automatico|Automático|Otomatik|Automatyczny|Авто|Automatisch
Graphite|Graphit|Grafito|Graphite|Grafite|Grafite|Grafit|Grafit|Графит|Grafiet
Colors|Farben|Colores|Couleurs|Colori|Cores|Renkler|Kolory|Цвета|Kleuren
Midnight|Mitternacht|Medianoche|Minuit|Mezzanotte|Meia-noite|Gece yarısı|Północ|Полночь|Middernacht
Berry|Beere|Baya|Baie|Bacca|Frutos|Böğürtlen|Jagoda|Ягода|Bes
Ocean|Ozean|Océano|Océan|Oceano|Oceano|Okyanus|Ocean|Океан|Oceaan
Forest|Wald|Bosque|Forêt|Foresta|Floresta|Orman|Las|Лес|Bos
Rose gold|Roségold|Oro rosa|Or rose|Oro rosa|Ouro rosa|Roze altın|Różowe złoto|Розовое золото|Roségoud
Nord|Nord|Nord|Nord|Nord|Nord|Nord|Nord|Nord|Nord
Special|Besonders|Especiales|Spéciaux|Speciali|Especiais|Özel|Specjalne|Особые|Bijzonder
Galaxy|Galaxie|Galaxia|Galaxie|Galassia|Galáxia|Galaksi|Galaktyka|Галактика|Melkweg
Rainbow|Regenbogen|Arcoíris|Arc-en-ciel|Arcobaleno|Arco-íris|Gökkuşağı|Tęcza|Радуга|Regenboog
Candy|Bonbon|Caramelo|Bonbon|Caramella|Doce|Şeker|Cukierek|Конфета|Snoep
Light & colorful|Hell & bunt|Claros y coloridos|Clairs et colorés|Chiari e colorati|Claros e coloridos|Açık ve renkli|Jasne i kolorowe|Светлые и яркие|Licht & kleurig
Mint|Minze|Menta|Menthe|Menta|Menta|Nane|Mięta|Мята|Munt
Custom style|Eigener Stil|Estilo propio|Style personnalisé|Stile personale|Estilo próprio|Özel stil|Własny styl|Свой стиль|Eigen stijl
Custom|Eigenes|Propio|Perso|Personale|Próprio|Özel|Własne|Свой|Eigen
Deep blue|Tiefblau|Azul profundo|Bleu profond|Blu profondo|Azul profundo|Koyu mavi|Głęboki błękit|Тёмно-синий|Diepblauw
Silver|Silber|Plata|Argent|Argento|Prata|Gümüş|Srebrny|Серебро|Zilver
Ultramarine|Ultramarin|Ultramar|Outremer|Oltremare|Ultramarino|Lacivert|Ultramaryna|Ультрамарин|Ultramarijn
Sage|Salbei|Salvia|Sauge|Salvia|Salva|Adaçayı|Szałwia|Шалфей|Salie
iPhone colors|iPhone-Farben|Colores iPhone|Couleurs iPhone|Colori iPhone|Cores iPhone|iPhone renkleri|Kolory iPhone|Цвета iPhone|iPhone-kleuren
Styles|Stile|Estilos|Styles|Stili|Estilos|Stiller|Style|Стили|Stijlen
How your island looks|So sieht deine Insel aus|El aspecto de tu isla|L’apparence de votre île|L’aspetto della tua isola|O visual da sua ilha|Adanın görünümü|Wygląd twojej wyspy|Как выглядит ваш остров|Zo ziet je eiland eruit
Accent color|Akzentfarbe|Color de acento|Couleur d’accent|Colore principale|Cor de destaque|Vurgu rengi|Kolor akcentu|Акцентный цвет|Accentkleur
Color|Farbe|Color|Couleur|Colore|Cor|Renk|Kolor|Цвет|Kleur
For sliders, menu and waves|Für Regler, Menü und Wellen|Para controles, menú y ondas|Pour curseurs, menu et ondes|Per cursori, menu e onde|Para controlos, menu e ondas|Kaydırıcı, menü ve dalgalar|Suwaki, menu i fale|Для ползунков, меню и волн|Voor schuifjes, menu en golven
Color from cover|Farbe vom Cover|Color de la portada|Couleur de la pochette|Colore dalla copertina|Cor da capa|Kapaktan renk|Kolor z okładki|Цвет с обложки|Kleur van hoes
With music, island, card and start page take the album art colors|Bei Musik nehmen Insel, Karte und Startseite die Farben des Albumbilds an|Con música, la isla usa los colores de la portada|Avec la musique, l’île prend les couleurs de la pochette|Con la musica, l’isola usa i colori della copertina|Com música, a ilha usa as cores da capa|Müzikte ada albüm kapağı renklerini alır|Przy muzyce wyspa przyjmuje kolory okładki|При музыке остров берёт цвета обложки|Bij muziek neemt het eiland de kleuren van de hoes over
Color 1|Farbe 1|Color 1|Couleur 1|Colore 1|Cor 1|Renk 1|Kolor 1|Цвет 1|Kleur 1
Color 2|Farbe 2|Color 2|Couleur 2|Colore 2|Cor 2|Renk 2|Kolor 2|Цвет 2|Kleur 2
Text|Schrift|Texto|Texte|Testo|Texto|Yazı|Czcionka|Текст|Tekst
Accent|Akzent|Acento|Accent|Accento|Destaque|Vurgu|Akcent|Акцент|Accent
Style|Stil|Estilo|Style|Stile|Estilo|Stil|Styl|Стиль|Stijl
Shape & motion|Form & Bewegung|Forma y movimiento|Forme et mouvement|Forma e movimento|Forma e movimento|Şekil ve hareket|Kształt i ruch|Форма и движение|Vorm & beweging
Size, position and animation|Größe, Position und Animation|Tamaño, posición y animación|Taille, position et animation|Dimensioni, posizione e animazione|Tamanho, posição e animação|Boyut, konum ve animasyon|Rozmiar, położenie i animacja|Размер, положение и анимация|Grootte, positie en animatie
Shape|Form|Forma|Forme|Forma|Forma|Şekil|Kształt|Форма|Vorm
Notch sticks to the edge, bar is wide, dot is tiny|Notch klebt am Rand, Leiste ist breit, Punkt ist winzig|Notch se pega al borde, barra es ancha, punto es diminuto|L’encoche colle au bord, la barre est large, le point minuscule|Notch al bordo, barra larga, punto minuscolo|Notch junto à borda, barra larga, ponto minúsculo|Çentik kenara yapışır, çubuk geniş, nokta minik|Notch przy krawędzi, pasek szeroki, punkt malutki|Чёлка у края, полоса широкая, точка крошечная|Notch zit aan de rand, balk is breed, punt is piepklein
Notch|Notch|Notch|Encoche|Notch|Notch|Çentik|Notch|Чёлка|Notch
Bar|Leiste|Barra|Barre|Barra|Barra|Çubuk|Pasek|Полоса|Balk
Dot|Punkt|Punto|Point|Punto|Ponto|Nokta|Punkt|Точка|Punt
Screen edge|Bildschirmrand|Borde de pantalla|Bord de l’écran|Bordo schermo|Borda do ecrã|Ekran kenarı|Krawędź ekranu|Край экрана|Schermrand
Top|Oben|Arriba|Haut|In alto|Cima|Üst|Góra|Сверху|Boven
Bottom|Unten|Abajo|Bas|In basso|Baixo|Alt kenar|Dół|Снизу|Onder
When idle|Im Ruhezustand|En reposo|Au repos|A riposo|Em repouso|Boştayken|W spoczynku|В покое|In rust
Date|Datum|Fecha|Date|Data|Data|Tarih|Data|Дата|Datum
Black|Schwarz|Negro|Noir|Nero|Preto|Siyah|Czarny|Чёрный|Zwart
Motion|Bewegung|Movimiento|Mouvement|Movimento|Movimento|Hareket|Ruch|Движение|Beweging
Opening|Aufklappen|Apertura|Ouverture|Apertura|Abertura|Açılış|Rozwijanie|Раскрытие|Uitklappen
Springy|Federnd|Elástico|Rebond|Elastico|Elástico|Yaylı|Sprężyste|Пружина|Verend
Smooth|Weich|Suave|Doux|Morbido|Suave|Yumuşak|Miękkie|Плавно|Zacht
Fast|Schnell|Rápido|Rapide|Veloce|Rápido|Hızlı|Szybkie|Быстро|Snel
Fine tuning|Feinschliff|Ajuste fino|Finitions|Rifiniture|Ajuste fino|İnce ayar|Dopracowanie|Тонкая настройка|Fijnafstelling
Size|Größe|Tamaño|Taille|Dimensione|Tamanho|Boyut|Rozmiar|Размер|Grootte
Island length|Länge der Insel|Longitud de la isla|Longueur de l’île|Lunghezza isola|Comprimento da ilha|Ada uzunluğu|Długość wyspy|Длина острова|Lengte eiland
Makes the small island longer|Macht die kleine Insel länger|Alarga la isla pequeña|Allonge la petite île|Allunga l’isola piccola|Alonga a ilha pequena|Küçük adayı uzatır|Wydłuża małą wyspę|Удлиняет маленький остров|Maakt het kleine eiland langer
Distance to edge|Abstand zum Rand|Distancia al borde|Distance au bord|Distanza dal bordo|Distância à borda|Kenara uzaklık|Odstęp od krawędzi|Отступ от края|Afstand tot rand
Opacity|Deckkraft|Opacidad|Opacité|Opacità|Opacidade|Saydamlık|Krycie|Непрозрачность|Dekking
Capsule color|Farbe der Kapsel|Color de la cápsula|Couleur de la capsule|Colore capsula|Cor da cápsula|Kapsül rengi|Kolor kapsuły|Цвет капсулы|Kleur capsule
Gradient|Farbverlauf|Degradado|Dégradé|Sfumatura|Degradê|Geçiş|Gradient|Градиент|Verloop
String lights|Lichterkette|Luces navideñas|Guirlande|Lucine|Luzinhas|Işık zinciri|Lampki|Гирлянда|Lichtsnoer
Colorful lights run around the island|Bunte Lämpchen laufen um die Insel|Lucecitas de colores alrededor de la isla|Des lumières colorées autour de l’île|Lucine colorate intorno all’isola|Luzes coloridas à volta da ilha|Adanın çevresinde renkli ışıklar|Kolorowe lampki wokół wyspy|Разноцветные огоньки вокруг острова|Gekleurde lampjes rond het eiland
Santa hat|Weihnachtsmütze|Gorro de Navidad|Bonnet de Noël|Cappello di Natale|Gorro de Natal|Noel şapkası|Czapka Mikołaja|Шапка Санты|Kerstmuts
In December the island wears a hat|Im Dezember sitzt eine Mütze auf der Insel|En diciembre la isla lleva gorro|En décembre, l’île porte un bonnet|A dicembre l’isola porta un cappello|Em dezembro a ilha usa gorro|Aralıkta adaya şapka|W grudniu wyspa nosi czapkę|В декабре на острове шапка|In december draagt het eiland een muts
Small island|Kleine Insel|Isla pequeña|Petite île|Isola piccola|Ilha pequena|Küçük ada|Mała wyspa|Маленький остров|Klein eiland
What the capsule shows and how you use it|Was die Kapsel zeigt und wie du sie bedienst|Qué muestra la cápsula y cómo se usa|Ce qu’affiche la capsule et comment l’utiliser|Cosa mostra la capsula e come si usa|O que a cápsula mostra e como usar|Kapsülün gösterdikleri ve kullanımı|Co pokazuje kapsuła i obsługa|Что показывает капсула и как управлять|Wat de capsule toont en hoe je hem bedient
Icon and temperature|Symbol und Temperatur|Icono y temperatura|Icône et température|Icona e temperatura|Ícone e temperatura|Simge ve sıcaklık|Ikona i temperatura|Значок и температура|Pictogram en temperatuur
Seconds|Sekunden|Segundos|Secondes|Secondi|Segundos|Saniye|Sekundy|Секунды|Seconden
Music bubble|Musik-Bubble|Burbuja de música|Bulle musicale|Bolla musica|Bolha de música|Müzik balonu|Bąbel muzyki|Пузырь музыки|Muziekbubbel
Small bubble next to the island|Kleine Blase neben der Insel|Pequeña burbuja junto a la isla|Petite bulle à côté de l’île|Piccola bolla accanto all’isola|Pequena bolha ao lado da ilha|Adanın yanında küçük balon|Mały bąbel obok wyspy|Пузырёк рядом с островом|Kleine bubbel naast het eiland
Cover from the web|Cover aus dem Netz|Portada de internet|Pochette depuis le web|Copertina dal web|Capa da internet|İnternetten kapak|Okładka z sieci|Обложка из сети|Hoes van internet
If Windows has none. Title and artist are sent to Apple (iTunes)|Wenn Windows keins liefert. Titel und Interpret gehen dafür an Apple (iTunes)|Si Windows no la da. Título y artista se envían a Apple (iTunes)|Si Windows n’en fournit pas. Titre et artiste envoyés à Apple (iTunes)|Se Windows non la fornisce. Titolo e artista vanno ad Apple (iTunes)|Se o Windows não a fornecer. Título e artista vão para a Apple (iTunes)|Windows vermezse. Başlık ve sanatçı Apple’a (iTunes) gider|Gdy Windows jej nie ma. Tytuł i wykonawca trafiają do Apple (iTunes)|Если Windows не даёт. Название и артист отправляются в Apple (iTunes)|Als Windows er geen heeft. Titel en artiest gaan naar Apple (iTunes)
Cover in the bubble|Albumbild im Bubble|Portada en la burbuja|Pochette dans la bulle|Copertina nella bolla|Capa na bolha|Balonda kapak|Okładka w bąblu|Обложка в пузыре|Hoes in de bubbel
Wave in the bubble|Welle im Bubble|Onda en la burbuja|Onde dans la bulle|Onda nella bolla|Onda na bolha|Balonda dalga|Fala w bąblu|Волна в пузыре|Golf in de bubbel
Multiple activities|Mehrere Aktivitäten|Varias actividades|Plusieurs activités|Più attività|Várias atividades|Birden fazla etkinlik|Wiele aktywności|Несколько действий|Meerdere activiteiten
When music and timer run together|Wenn Musik und Timer gleichzeitig laufen|Si hay música y temporizador a la vez|Quand musique et minuteur sont actifs|Quando musica e timer sono insieme|Quando música e temporizador coincidem|Müzik ve zamanlayıcı birlikteyken|Gdy muzyka i minutnik działają razem|Когда идут музыка и таймер|Als muziek en timer samen lopen
Beside|Daneben|Al lado|À côté|Accanto|Ao lado|Yanında|Obok|Рядом|Ernaast
Inside|Drinnen|Dentro|Dedans|Dentro|Dentro|İçinde|W środku|Внутри|Erin
Controls|Bedienung|Manejo|Utilisation|Comandi|Utilização|Kullanım|Obsługa|Управление|Bediening
Live card like on iPhone|Live-Karte wie am iPhone|Tarjeta en vivo como en iPhone|Carte en direct comme sur iPhone|Scheda live come su iPhone|Cartão ao vivo como no iPhone|iPhone gibi canlı kart|Karta na żywo jak w iPhone|Живая карточка как на iPhone|Livekaart zoals op iPhone
Shows music, timer or call first; one click opens everything|Zeigt erst Musik, Timer oder Anruf, ein Klick öffnet alles|Muestra música, temporizador o llamada; un clic abre todo|Affiche d’abord musique, minuteur ou appel ; un clic ouvre tout|Mostra prima musica, timer o chiamata; un clic apre tutto|Mostra música, temporizador ou chamada; um clique abre tudo|Önce müzik, süre veya arama; tıkla hepsi açılır|Najpierw muzyka, minutnik lub rozmowa; klik otwiera wszystko|Сначала музыка, таймер или звонок; клик открывает всё|Toont eerst muziek, timer of gesprek; een klik opent alles
Open island|Insel öffnen|Abrir la isla|Ouvrir l’île|Apri isola|Abrir ilha|Adayı aç|Otwieranie wyspy|Открытие острова|Eiland openen
Mouse over|Maus darüber|Al pasar el ratón|Survol|Passaggio mouse|Passar o rato|Fare üstünde|Najechanie|Наведение|Muis erover
Click|Klick|Clic|Clic|Clic|Clique|Tıklama|Kliknięcie|Клик|Klik
Close after|Schließen nach|Cerrar tras|Fermer après|Chiudi dopo|Fechar após|Kapanma süresi|Zamknij po|Закрывать через|Sluiten na
After the mouse leaves|Nachdem die Maus weg ist|Cuando el ratón se va|Après le départ de la souris|Dopo che il mouse se ne va|Depois de o rato sair|Fare ayrıldıktan sonra|Po odsunięciu myszy|После ухода мыши|Nadat de muis weg is
Show on opening|Beim Öffnen zeigen|Mostrar al abrir|Afficher à l’ouverture|Mostra all’apertura|Mostrar ao abrir|Açılınca göster|Pokaż po otwarciu|Показывать при открытии|Tonen bij openen
Last used|Zuletzt|Lo último|Dernier|Ultimo|Último|Son kullanılan|Ostatnie|Последнее|Laatst gebruikt
Capsule gestures|Gesten auf der Kapsel|Gestos en la cápsula|Gestes sur la capsule|Gesti sulla capsula|Gestos na cápsula|Kapsül hareketleri|Gesty na kapsule|Жесты на капсуле|Gebaren op de capsule
Wheel: volume, middle click: play/pause|Mausrad: Lautstärke, Mittelklick: Play/Pause|Rueda: volumen, clic central: play/pausa|Molette : volume, clic central : lecture/pause|Rotella: volume, clic centrale: play/pausa|Roda: volume, clique central: play/pausa|Tekerlek: ses, orta tık: oynat/duraklat|Kółko: głośność, środkowy: play/pauza|Колесо: громкость, средняя кнопка: пауза|Wiel: volume, middenklik: afspelen/pauze
Lyrics|Liedtext|Letra|Paroles|Testo|Letras|Şarkı sözü|Tekst piosenki|Текст песни|Songtekst
Lines for the current music|Zeilen zur laufenden Musik|Versos de la música actual|Lignes de la musique en cours|Righe del brano in ascolto|Linhas da música atual|Çalan müziğin satırları|Wersy bieżącej muzyki|Строки текущей песни|Regels bij de muziek
Show lyrics|Liedtext anzeigen|Mostrar letra|Afficher les paroles|Mostra testo|Mostrar letras|Sözleri göster|Pokazuj tekst|Показывать текст|Songtekst tonen
Title and artist are sent to lrclib.net|Titel und Interpret gehen dafür an lrclib.net|Título y artista se envían a lrclib.net|Titre et artiste envoyés à lrclib.net|Titolo e artista vanno a lrclib.net|Título e artista vão para lrclib.net|Başlık ve sanatçı lrclib.net’e gider|Tytuł i wykonawca trafiają do lrclib.net|Название и артист отправляются на lrclib.net|Titel en artiest gaan naar lrclib.net
Words light up|Wörter leuchten mit|Las palabras se iluminan|Les mots s’illuminent|Le parole si illuminano|As palavras acendem|Kelimeler parlasın|Słowa się podświetlają|Подсветка слов|Woorden lichten op
With real word timing where available, otherwise estimated|Mit echten Wort-Zeiten wo es sie gibt, sonst geschätzt|Con tiempos reales si existen; si no, estimados|Minutage réel si disponible, sinon estimé|Tempi reali se disponibili, altrimenti stimati|Tempos reais se houver, senão estimados|Varsa gerçek zamanlama, yoksa tahmin|Prawdziwe czasy słów lub szacowane|Точные метки, если есть, иначе примерные|Echte woordtijden waar mogelijk, anders geschat
Only exact text in the island|Nur genauen Text in der Insel|Solo texto exacto en la isla|Seulement le texte exact dans l’île|Solo testo preciso nell’isola|Só texto exato na ilha|Adada yalnızca kesin söz|W wyspie tylko dokładny tekst|В острове только точный текст|Alleen exacte tekst in het eiland
Untimed text then appears only in the “Music” tab|Text ohne Zeitangaben steht dann nur im Tab „Musik“|El texto sin tiempos solo sale en la pestaña “Música”|Le texte sans minutage reste dans l’onglet « Musique »|Il testo senza tempi appare solo nella scheda “Musica”|Texto sem tempos aparece só no separador “Música”|Zamansız sözler yalnız “Müzik” sekmesinde|Tekst bez czasów tylko w karcie „Muzyka”|Текст без меток только во вкладке «Музыка»|Tekst zonder tijden alleen op tabblad “Muziek”
Timing|Zeitpunkt|Sincronía|Synchronisation|Sincronia|Sincronia|Zamanlama|Synchronizacja|Синхронизация|Timing
Offset|Versatz|Desfase|Décalage|Scarto|Desvio|Kaydırma|Przesunięcie|Смещение|Verschuiving
If the text comes too early or too late|Wenn der Text zu früh oder zu spät kommt|Si la letra va adelantada o atrasada|Si le texte arrive trop tôt ou tard|Se il testo è in anticipo o in ritardo|Se o texto vier cedo ou tarde|Sözler erken veya geç gelirse|Gdy tekst jest za wcześnie lub za późno|Если текст спешит или опаздывает|Als de tekst te vroeg of te laat komt
In the “Music” tab: “Lyrics earlier/later” or right-click the current line. The island remembers it per song.|Im Tab „Musik“: „Text früher/später“ oder Rechtsklick auf die gerade gesungene Zeile. Die Insel merkt sich das pro Lied.|En “Música”: “Letra antes/después” o clic derecho en el verso actual. Se guarda por canción.|Dans « Musique » : « plus tôt/plus tard » ou clic droit sur la ligne chantée. Mémorisé par titre.|In “Musica”: “Testo prima/dopo” o clic destro sulla riga attuale. Salvato per brano.|Em “Música”: “mais cedo/tarde” ou clique direito na linha atual. Guardado por música.|“Müzik” sekmesinde erken/geç ya da söylenen satıra sağ tık. Şarkı başına hatırlanır.|W karcie „Muzyka”: wcześniej/później lub prawy klik na wersie. Zapamiętywane dla utworu.|Во вкладке «Музыка»: раньше/позже или правый клик по строке. Запоминается для песни.|Op “Muziek”: eerder/later of rechtsklik op de huidige regel. Per nummer onthouden.
Start page|Startseite|Inicio|Accueil|Home|Página inicial|Ana sayfa|Strona startowa|Главная|Startpagina
Quick toggles and timers|Schnellschalter und Timer|Accesos rápidos y temporizadores|Raccourcis et minuteurs|Comandi rapidi e timer|Atalhos e temporizadores|Hızlı düğmeler ve süreler|Szybkie przełączniki i minutniki|Быстрые кнопки и таймеры|Snelknoppen en timers
Quick toggles|Schnellschalter|Accesos rápidos|Raccourcis|Comandi rapidi|Atalhos|Hızlı düğmeler|Szybkie przełączniki|Быстрые кнопки|Snelknoppen
Choose quick toggles|Schnellschalter auswählen|Elegir accesos rápidos|Choisir les raccourcis|Scegli i comandi|Escolher atalhos|Hızlı düğmeleri seç|Wybierz przełączniki|Выбрать кнопки|Snelknoppen kiezen
Wi-Fi, Bluetooth, screenshot, lock …|WLAN, Bluetooth, Screenshot, Sperren …|Wi-Fi, Bluetooth, captura, bloqueo …|Wi-Fi, Bluetooth, capture, verrouillage …|Wi-Fi, Bluetooth, screenshot, blocco …|Wi-Fi, Bluetooth, captura, bloqueio …|Wi-Fi, Bluetooth, ekran görüntüsü, kilit …|Wi-Fi, Bluetooth, zrzut, blokada …|Wi-Fi, Bluetooth, снимок, блокировка …|Wifi, Bluetooth, screenshot, vergrendelen …
Presets in minutes|Voreinstellungen in Minuten|Valores en minutos|Préréglages en minutes|Preimpostazioni in minuti|Predefinições em minutos|Hazır dakikalar|Ustawienia w minutach|Заготовки в минутах|Voorinstellingen in minuten
Up to 6 values, separated by commas|Bis zu 6 Werte, mit Komma getrennt|Hasta 6 valores, separados por comas|Jusqu’à 6 valeurs, séparées par des virgules|Fino a 6 valori, separati da virgole|Até 6 valores, separados por vírgulas|En çok 6 değer, virgülle|Do 6 wartości po przecinku|До 6 значений через запятую|Tot 6 waarden, met komma’s
Sound at the end|Ton am Ende|Sonido al terminar|Son à la fin|Suono alla fine|Som no fim|Bitince ses|Dźwięk na koniec|Звук в конце|Geluid aan het eind
Banners and live activities|Banner und Live-Aktivitäten|Avisos y actividades en vivo|Bannières et activités en direct|Banner e attività live|Avisos e atividades ao vivo|Afişler ve canlı etkinlikler|Banery i aktywności na żywo|Баннеры и живые действия|Banners en live-activiteiten
App messages|App-Nachrichten|Mensajes de apps|Messages des apps|Messaggi delle app|Mensagens de apps|Uygulama bildirimleri|Wiadomości z aplikacji|Сообщения приложений|App-berichten
Show in the island|In der Insel anzeigen|Mostrar en la isla|Afficher dans l’île|Mostra nell’isola|Mostrar na ilha|Adada göster|Pokazuj w wyspie|Показывать в острове|In het eiland tonen
Discord, WhatsApp, email and others|Discord, WhatsApp, E-Mail und andere|Discord, WhatsApp, correo y otros|Discord, WhatsApp, e-mail et autres|Discord, WhatsApp, e-mail e altri|Discord, WhatsApp, e-mail e outros|Discord, WhatsApp, e-posta ve diğerleri|Discord, WhatsApp, e-mail i inne|Discord, WhatsApp, почта и другие|Discord, WhatsApp, e-mail en meer
Do not disturb mode|Ruhemodus|Modo silencio|Mode silencieux|Modalità silenziosa|Modo silencioso|Sessiz mod|Tryb cichy|Тихий режим|Stille modus
No banners, messages only go to history|Keine Banner, Nachrichten landen nur im Verlauf|Sin avisos; los mensajes van al historial|Pas de bannières, messages dans l’historique|Niente banner, i messaggi vanno nella cronologia|Sem avisos; mensagens só no histórico|Afiş yok, mesajlar geçmişe|Bez banerów, tylko historia|Без баннеров, только в истории|Geen banners, alleen in geschiedenis
Which apps count as a call|Welche Apps als Anruf zählen|Qué apps cuentan como llamada|Quelles applis comptent comme appel|Quali app contano come chiamata|Quais apps contam como chamada|Hangi uygulamalar arama sayılır|Które aplikacje liczą się jako rozmowa|Какие приложения считаются звонком|Welke apps als gesprek tellen
Apps with microphone access|Apps mit Mikrofonzugriff|Apps con acceso al micrófono|Applis ayant accès au micro|App con accesso al microfono|Apps com acesso ao microfone|Mikrofon erişimi olan uygulamalar|Aplikacje z dostępem do mikrofonu|Приложения с доступом к микрофону|Apps met microfoontoegang
No app is using the microphone|Keine App nutzt das Mikrofon|Ninguna app usa el micrófono|Aucune appli n’utilise le micro|Nessuna app usa il microfono|Nenhum app está usando o microfone|Mikrofonu kullanan uygulama yok|Żadna aplikacja nie używa mikrofonu|Ни одно приложение не использует микрофон|Geen app gebruikt de microfoon
In use now|Gerade aktiv|En uso ahora|En cours d’utilisation|In uso ora|Em uso agora|Şu anda kullanılıyor|Teraz w użyciu|Используется сейчас|Nu in gebruik
Your apps|Deine Apps|Tus apps|Vos applis|Le tue app|Seus apps|Uygulamaların|Twoje aplikacje|Ваши приложения|Jouw apps
Not used yet|Noch nicht genutzt|Aún sin usar|Pas encore utilisée|Non ancora usata|Ainda não usado|Henüz kullanılmadı|Jeszcze nieużywana|Ещё не использовалось|Nog niet gebruikt
Add app|App hinzufügen|Añadir app|Ajouter une appli|Aggiungi app|Adicionar app|Uygulama ekle|Dodaj aplikację|Добавить приложение|App toevoegen
Name of the program without .exe|Name des Programms ohne .exe|Nombre del programa sin .exe|Nom du programme sans .exe|Nome del programma senza .exe|Nome do programa sem .exe|Program adı (.exe olmadan)|Nazwa programu bez .exe|Название программы без .exe|Naam van het programma zonder .exe
Switched on, the app is shown as a call while it uses the microphone.|Eingeschaltet wird die App als Anruf angezeigt, solange sie das Mikrofon nutzt.|Activada, la app se muestra como llamada mientras usa el micrófono.|Activée, l’appli s’affiche comme un appel tant qu’elle utilise le micro.|Se attiva, l’app appare come chiamata mentre usa il microfono.|Ativado, o app aparece como chamada enquanto usa o microfone.|Açıkken uygulama mikrofonu kullanırken arama olarak gösterilir.|Włączona aplikacja jest pokazywana jako rozmowa, gdy używa mikrofonu.|Если включено, приложение показывается как звонок, пока использует микрофон.|Ingeschakeld wordt de app als gesprek getoond zolang ze de microfoon gebruikt.
Microphone|Mikrofon|Micrófono|Micro|Microfono|Microfone|Mikrofon|Mikrofon|Микрофон|Microfoon
Add|Hinzufügen|Añadir|Ajouter|Aggiungi|Adicionar|Ekle|Dodaj|Добавить|Toevoegen
Edit start page|Startseite bearbeiten|Editar inicio|Modifier l’accueil|Modifica la home|Editar início|Ana sayfayı düzenle|Edytuj stronę główną|Изменить главную|Startpagina bewerken
Drag to resize|Ziehen zum Ändern der Größe|Arrastra para cambiar el tamaño|Glisser pour redimensionner|Trascina per ridimensionare|Arraste para redimensionar|Boyutlandırmak için sürükle|Przeciągnij, aby zmienić rozmiar|Потяните, чтобы изменить размер|Sleep om het formaat te wijzigen
Done|Fertig|Listo|Terminé|Fine|Concluído|Bitti|Gotowe|Готово|Klaar
Show or hide|Ein- oder ausblenden|Mostrar u ocultar|Afficher ou masquer|Mostra o nascondi|Mostrar ou ocultar|Göster veya gizle|Pokaż lub ukryj|Показать или скрыть|Tonen of verbergen
Muted apps|Stumme Apps|Apps silenciadas|Apps en sourdine|App silenziate|Apps silenciadas|Sessize alınanlar|Wyciszone aplikacje|Заглушённые приложения|Gedempte apps
Ignored completely, e.g. steam, spotify|Werden ganz ignoriert, z. B. steam, spotify|Se ignoran, p. ej. steam, spotify|Ignorées, p. ex. steam, spotify|Ignorate, es. steam, spotify|Ignoradas, ex. steam, spotify|Tamamen yok sayılır, örn. steam, spotify|Całkiem ignorowane, np. steam, spotify|Полностью игнорируются, напр. steam, spotify|Volledig genegeerd, bijv. steam, spotify
Call and camera|Anruf und Kamera|Llamada y cámara|Appel et caméra|Chiamata e fotocamera|Chamada e câmara|Arama ve kamera|Rozmowa i kamera|Звонок и камера|Gesprek en camera
Call bubble|Anruf-Bubble|Burbuja de llamada|Bulle d’appel|Bolla chiamata|Bolha de chamada|Arama balonu|Bąbel rozmowy|Пузырь звонка|Gespreksbubbel
Duration and microphone during a call|Dauer und Mikrofon während eines Anrufs|Duración y micrófono en llamada|Durée et micro pendant un appel|Durata e microfono in chiamata|Duração e microfone na chamada|Aramada süre ve mikrofon|Czas i mikrofon w rozmowie|Длительность и микрофон во время звонка|Duur en microfoon tijdens gesprek
Camera indicator|Kamera-Anzeige|Indicador de cámara|Témoin caméra|Indicatore fotocamera|Indicador de câmara|Kamera göstergesi|Wskaźnik kamery|Индикатор камеры|Cameralampje
Green bubble while the camera is on|Grüne Bubble, solange die Kamera läuft|Burbuja verde mientras la cámara está activa|Bulle verte quand la caméra tourne|Bolla verde con fotocamera attiva|Bolha verde com a câmara ligada|Kamera açıkken yeşil balon|Zielony bąbel, gdy kamera działa|Зелёный пузырь, пока камера включена|Groene bubbel zolang de camera aan is
Short popups|Kurze Einblendungen|Avisos breves|Brèves apparitions|Avvisi brevi|Avisos curtos|Kısa bildirimler|Krótkie powiadomienia|Краткие всплытия|Korte meldingen
Live popups|Live-Einblendungen|Avisos en vivo|Aperçus en direct|Avvisi live|Avisos ao vivo|Canlı göstergeler|Podglądy na żywo|Живые всплытия|Live meldingen
Volume and timer below the island|Lautstärke und Timer unter der Insel|Volumen y temporizador bajo la isla|Volume et minuteur sous l’île|Volume e timer sotto l’isola|Volume e temporizador sob a ilha|Ses ve süre adanın altında|Głośność i minutnik pod wyspą|Громкость и таймер под островом|Volume en timer onder het eiland
Audio device|Audiogerät|Dispositivo de audio|Périphérique audio|Dispositivo audio|Dispositivo de áudio|Ses aygıtı|Urządzenie audio|Аудиоустройство|Audioapparaat
Switching to headphones or speakers|Wechsel zu Kopfhörern oder Lautsprechern|Cambio a auriculares o altavoces|Passage au casque ou aux haut-parleurs|Passaggio a cuffie o altoparlanti|Mudança para auscultadores ou colunas|Kulaklık/hoparlör geçişi|Zmiana na słuchawki lub głośniki|Переключение на наушники или колонки|Wisselen naar koptelefoon of speakers
“Copied”|„Kopiert“|“Copiado”|« Copié »|“Copiato”|“Copiado”|“Kopyalandı”|„Skopiowano”|«Скопировано»|“Gekopieerd”
Needs clipboard history|Braucht den Zwischenablage-Verlauf|Requiere el historial del portapapeles|Nécessite l’historique du presse-papiers|Richiede la cronologia appunti|Requer o histórico da área de transferência|Pano geçmişi gerekir|Wymaga historii schowka|Нужна история буфера|Vereist klembordgeschiedenis
Download finished|Download fertig|Descarga completada|Téléchargement terminé|Download completato|Download concluído|İndirme bitti|Pobieranie zakończone|Загрузка завершена|Download klaar
Unlock animation|Entsperr-Animation|Animación de desbloqueo|Animation de déverrouillage|Animazione di sblocco|Animação de desbloqueio|Kilit açma animasyonu|Animacja odblokowania|Анимация разблокировки|Ontgrendelanimatie
Screenshot preview|Screenshot-Vorschau|Vista previa de captura|Aperçu de capture|Anteprima screenshot|Pré-visualização de captura|Ekran görüntüsü önizleme|Podgląd zrzutu|Предпросмотр снимка|Screenshotvoorbeeld
Shows a newly copied image to save|Zeigt ein neu kopiertes Bild zum Speichern|Muestra la imagen copiada para guardarla|Affiche l’image copiée à enregistrer|Mostra l’immagine copiata da salvare|Mostra a imagem copiada para guardar|Kopyalanan resmi kaydetmek için gösterir|Pokazuje skopiowany obraz do zapisu|Показывает скопированное изображение|Toont een gekopieerde afbeelding om op te slaan
Breaks|Pausen|Pausas|Pauses|Pause|Pausas|Molalar|Przerwy|Перерывы|Pauzes
Break reminder|Pausen-Erinnerung|Recordatorio de pausa|Rappel de pause|Promemoria pausa|Lembrete de pausa|Mola hatırlatıcı|Przypomnienie o przerwie|Напоминание о перерыве|Pauzeherinnering
Reminds you after this time at the PC|Erinnert dich nach dieser Zeit am PC|Te avisa tras este tiempo ante el PC|Vous prévient après ce temps devant le PC|Ti avvisa dopo questo tempo al PC|Avisa após este tempo ao PC|PC başında bu süreden sonra uyarır|Przypomina po tym czasie|Напоминает после этого времени за ПК|Herinnert je na deze tijd achter de pc
Off|Aus|No|Non|No|Não|Kapalı|Wył.|Выкл.|Uit
General|Allgemein|General|Général|Generali|Geral|Genel|Ogólne|Общие|Algemeen
Startup, shortcut and position|Start, Tastenkürzel und Position|Inicio, atajo y posición|Démarrage, raccourci et position|Avvio, scorciatoia e posizione|Arranque, atalho e posição|Başlangıç, kısayol, konum|Start, skrót i położenie|Запуск, клавиши и положение|Opstarten, sneltoets en positie
Appearance|Aussehen|Apariencia|Apparence|Aspetto|Aparência|Görünüm|Wygląd|Оформление|Uiterlijk
This window|Dieses Fenster|Esta ventana|Cette fenêtre|Questa finestra|Esta janela|Bu pencere|To okno|Это окно|Dit venster
Dark|Dunkel|Oscuro|Sombre|Scuro|Escuro|Koyu|Ciemny|Тёмная|Donker
Like Windows|Wie Windows|Como Windows|Comme Windows|Come Windows|Como o Windows|Windows gibi|Jak Windows|Как в Windows|Zoals Windows
Start with Windows|Mit Windows starten|Iniciar con Windows|Lancer avec Windows|Avvia con Windows|Iniciar com o Windows|Windows ile başlat|Uruchamiaj z Windows|Запускать с Windows|Met Windows starten
Shortcut|Tastenkürzel|Atajo de teclado|Raccourci clavier|Scorciatoia|Atalho|Kısayol|Skrót klawiszowy|Горячие клавиши|Sneltoets
Opens and closes the island. Ctrl+Alt+Space opens search|Öffnet und schließt die Insel. Die Suche öffnet Strg+Alt+Leertaste|Abre y cierra la isla. Ctrl+Alt+Espacio abre la búsqueda|Ouvre et ferme l’île. Ctrl+Alt+Espace ouvre la recherche|Apre e chiude l’isola. Ctrl+Alt+Spazio apre la ricerca|Abre e fecha a ilha. Ctrl+Alt+Espaço abre a pesquisa|Adayı açar/kapatır. Ctrl+Alt+Boşluk aramayı açar|Otwiera i zamyka wyspę. Ctrl+Alt+Spacja otwiera szukanie|Открывает и закрывает остров. Ctrl+Alt+Пробел — поиск|Opent en sluit het eiland. Ctrl+Alt+Spatie opent zoeken
Animations in this window|Animationen hier im Fenster|Animaciones en esta ventana|Animations dans cette fenêtre|Animazioni in questa finestra|Animações nesta janela|Bu pencerede animasyonlar|Animacje w tym oknie|Анимации в этом окне|Animaties in dit venster
Position|Position|Posición|Position|Posizione|Posição|Konum|Położenie|Положение|Positie
Magnetic|Magnetisch|Magnética|Magnétique|Magnetica|Magnética|Mıknatıslı|Magnetyczne|Магнит|Magnetisch
Snaps to the center when dragging|Rastet beim Verschieben in der Mitte ein|Se ajusta al centro al arrastrar|S’aimante au centre en déplaçant|Si aggancia al centro trascinando|Encaixa no centro ao arrastar|Sürüklerken ortaya yapışır|Przyciąga do środka przy przeciąganiu|Прилипает к центру при перемещении|Klikt bij slepen in het midden vast
Lock position|Position sperren|Bloquear posición|Verrouiller la position|Blocca posizione|Bloquear posição|Konumu kilitle|Zablokuj położenie|Закрепить положение|Positie vergrendelen
Reset|Zurücksetzen|Restablecer|Réinitialiser|Ripristina|Repor|Sıfırla|Resetuj|Сбросить|Herstellen
Back to the center|Zurück in die Mitte|Volver al centro|Retour au centre|Torna al centro|Voltar ao centro|Ortaya dön|Wróć na środek|Вернуть в центр|Terug naar het midden
Drag the capsule, header or menu to move it.|Zum Verschieben die Kapsel, die Kopfzeile oder das Menü ziehen.|Arrastra la cápsula, la cabecera o el menú para moverla.|Faites glisser la capsule, l’en-tête ou le menu.|Trascina la capsula, l’intestazione o il menu.|Arraste a cápsula, o cabeçalho ou o menu.|Taşımak için kapsülü, başlığı veya menüyü sürükle.|Przeciągnij kapsułę, nagłówek lub menu.|Тяните капсулу, заголовок или меню.|Sleep de capsule, kop of het menu om te verplaatsen.
Hiding|Verstecken|Ocultar|Masquage|Nascondi|Ocultar|Gizleme|Ukrywanie|Скрытие|Verbergen
When the island disappears|Wann die Insel verschwindet|Cuándo desaparece la isla|Quand l’île disparaît|Quando l’isola scompare|Quando a ilha desaparece|Ada ne zaman kaybolur|Kiedy wyspa znika|Когда остров исчезает|Wanneer het eiland verdwijnt
In the browser|Im Browser|En el navegador|Dans le navigateur|Nel browser|No navegador|Tarayıcıda|W przeglądarce|В браузере|In de browser
Fades and avoids the mouse|Wird blass und weicht der Maus aus|Se atenúa y esquiva el ratón|S’estompe et évite la souris|Sbiadisce e schiva il mouse|Esmaece e foge do rato|Solar ve fareden kaçar|Blednie i ucieka przed myszą|Бледнеет и уходит от мыши|Vervaagt en ontwijkt de muis
In fullscreen games|Bei Spielen im Vollbild|En juegos a pantalla completa|Dans les jeux en plein écran|Nei giochi a schermo intero|Em jogos em ecrã inteiro|Tam ekran oyunlarda|W grach na pełnym ekranie|В полноэкранных играх|Bij games op volledig scherm
Other programs|Weitere Programme|Otros programas|Autres programmes|Altri programmi|Outros programas|Diğer programlar|Inne programy|Другие программы|Andere programma’s
Without .exe, e.g. discord, code|Ohne .exe, z. B. discord, code|Sin .exe, p. ej. discord, code|Sans .exe, p. ex. discord, code|Senza .exe, es. discord, code|Sem .exe, ex. discord, code|.exe olmadan, örn. discord, code|Bez .exe, np. discord, code|Без .exe, напр. discord, code|Zonder .exe, bijv. discord, code
Always|Immer|Siempre|Toujours|Sempre|Sempre|Her zaman|Zawsze|Всегда|Altijd
Only visible via shortcut|Nur per Tastenkürzel sichtbar|Solo visible con el atajo|Visible uniquement par raccourci|Visibile solo con scorciatoia|Visível só por atalho|Yalnız kısayolla görünür|Widoczna tylko przez skrót|Виден только по клавишам|Alleen via sneltoets zichtbaar
Mouse|Maus|Ratón|Souris|Mouse|Rato|Fare|Mysz|Мышь|Muis
Show again when the mouse is near|Bei Mausnähe wieder zeigen|Reaparecer al acercar el ratón|Réafficher quand la souris approche|Mostra quando il mouse è vicino|Mostrar quando o rato se aproxima|Fare yaklaşınca geri göster|Pokaż, gdy mysz jest blisko|Показывать при приближении мыши|Weer tonen als de muis nadert
Range|Reichweite|Alcance|Portée|Raggio|Alcance|Menzil|Zasięg|Радиус|Bereik
Distance at which the island moves away|Ab welchem Abstand die Insel ausweicht|Distancia a la que la isla se aparta|Distance à laquelle l’île s’écarte|Distanza a cui l’isola si sposta|Distância a que a ilha se afasta|Adanın kaçtığı mesafe|Z jakiej odległości wyspa ustępuje|С какого расстояния остров уходит|Afstand waarop het eiland uitwijkt
Weather & data|Wetter & Daten|Tiempo y datos|Météo et données|Meteo e dati|Tempo e dados|Hava ve veriler|Pogoda i dane|Погода и данные|Weer & gegevens
Location, units and clipboard|Ort, Einheiten und Zwischenablage|Ubicación, unidades y portapapeles|Lieu, unités et presse-papiers|Luogo, unità e appunti|Local, unidades e área de transferência|Konum, birimler ve pano|Miejsce, jednostki i schowek|Место, единицы и буфер|Plaats, eenheden en klembord
Place|Ort|Lugar|Lieu|Luogo|Local|Yer|Miejsce|Город|Plaats
Keep history|Verlauf aufzeichnen|Guardar historial|Conserver l’historique|Salva cronologia|Guardar histórico|Geçmişi tut|Zapisuj historię|Вести историю|Geschiedenis bijhouden
Memory only. Copied passwords may show up too.|Nur im Arbeitsspeicher. Auch kopierte Passwörter können auftauchen.|Solo en memoria. También pueden aparecer contraseñas.|En mémoire seulement. Des mots de passe copiés peuvent apparaître.|Solo in memoria. Possono apparire anche password.|Só na memória. Palavras-passe copiadas podem aparecer.|Yalnız bellekte. Kopyalanan parolalar da görünebilir.|Tylko w pamięci. Mogą pojawić się hasła.|Только в памяти. Могут попасть и пароли.|Alleen in het geheugen. Gekopieerde wachtwoorden kunnen verschijnen.
Entries|Einträge|Entradas|Éléments|Voci|Entradas|Kayıt sayısı|Wpisy|Записи|Items
Updates & info|Updates & Info|Actualizaciones e info|Mises à jour et infos|Aggiornamenti e info|Atualizações e info|Güncellemeler ve bilgi|Aktualizacje i informacje|Обновления и сведения|Updates & info
Version, log, reset|Version, Protokoll, Zurücksetzen|Versión, registro, restablecer|Version, journal, réinitialisation|Versione, log, ripristino|Versão, registo, repor|Sürüm, günlük, sıfırlama|Wersja, log, reset|Версия, журнал, сброс|Versie, log, herstellen
Updates|Updates|Actualizaciones|Mises à jour|Aggiornamenti|Atualizações|Güncellemeler|Aktualizacje|Обновления|Updates
Check for new versions|Nach neuen Versionen suchen|Buscar versiones nuevas|Chercher de nouvelles versions|Cerca nuove versioni|Procurar novas versões|Yeni sürümleri denetle|Sprawdzaj nowe wersje|Проверять новые версии|Op nieuwe versies controleren
Install automatically|Automatisch installieren|Instalar automáticamente|Installer automatiquement|Installa automaticamente|Instalar automaticamente|Otomatik yükle|Instaluj automatycznie|Устанавливать автоматически|Automatisch installeren
Downloads in the background and restarts|Lädt im Hintergrund und startet neu|Descarga en segundo plano y reinicia|Télécharge en arrière-plan puis redémarre|Scarica in background e riavvia|Descarrega em segundo plano e reinicia|Arka planda indirip yeniden başlatır|Pobiera w tle i restartuje|Скачивает в фоне и перезапускает|Downloadt op de achtergrond en herstart
The app checks at startup and every 4 hours.|Die App sucht beim Start und alle 4 Stunden selbst.|La app comprueba al iniciar y cada 4 horas.|L’app vérifie au démarrage et toutes les 4 heures.|L’app controlla all’avvio e ogni 4 ore.|A app verifica no arranque e a cada 4 horas.|Uygulama açılışta ve 4 saatte bir denetler.|Aplikacja sprawdza przy starcie i co 4 godziny.|Проверка при запуске и каждые 4 часа.|De app controleert bij start en elke 4 uur.
Help|Hilfe|Ayuda|Aide|Aiuto|Ajuda|Yardım|Pomoc|Помощь|Hulp
Open|Öffnen|Abrir|Ouvrir|Apri|Abrir|Aç|Otwórz|Открыть|Openen
Log folder|Protokoll-Ordner|Carpeta de registros|Dossier des journaux|Cartella log|Pasta de registos|Günlük klasörü|Folder logów|Папка журналов|Logmap
Contains crash.log|Enthält crash.log|Contiene crash.log|Contient crash.log|Contiene crash.log|Contém crash.log|crash.log içerir|Zawiera crash.log|Содержит crash.log|Bevat crash.log
Reset all settings|Alle Einstellungen zurücksetzen|Restablecer todos los ajustes|Réinitialiser tous les réglages|Ripristina tutte le impostazioni|Repor todas as definições|Tüm ayarları sıfırla|Resetuj wszystkie ustawienia|Сбросить все настройки|Alle instellingen herstellen
On the start page|Auf der Startseite|En el inicio|Sur l’accueil|Nella home|Na página inicial|Ana sayfada|Na stronie startowej|На главной|Op de startpagina
Tap up to 12 ·|Bis zu 12 antippen ·|Toca hasta 12 ·|Jusqu’à 12 ·|Scegline fino a 12 ·|Toque até 12 ·|En çok 12 seç ·|Wybierz do 12 ·|До 12 ·|Tik tot 12 aan ·
Check for updates|Nach Updates suchen|Buscar actualizaciones|Rechercher des mises à jour|Cerca aggiornamenti|Procurar atualizações|Güncellemeleri denetle|Szukaj aktualizacji|Проверить обновления|Naar updates zoeken
none|keine|ninguna|aucune|nessuna|nenhuma|yok|brak|нет|geen
Shortcuts active|Tastenkürzel aktiv|Atajos activos|Raccourcis actifs|Scorciatoie attive|Atalhos ativos|Kısayollar etkin|Skróty aktywne|Сочетания включены|Sneltoetsen actief
Off frees all keys, your combinations stay saved|Aus gibt alle Tasten frei, deine Kombinationen bleiben gespeichert|Al desactivar se liberan las teclas; tus combinaciones se guardan|Désactivé, les touches sont libérées et vos combinaisons conservées|Se disattivate, i tasti sono liberi e le combinazioni restano salvate|Desativado, as teclas ficam livres e as combinações são mantidas|Kapalıyken tuşlar serbest kalır, kombinasyonların saklanır|Po wyłączeniu klawisze są wolne, a kombinacje zostają zapisane|Выкл. освобождает клавиши, сочетания сохраняются|Uit geeft alle toetsen vrij, je combinaties blijven bewaard
Turn this shortcut on or off|Dieses Kürzel ein- oder ausschalten|Activar o desactivar este atajo|Activer ou désactiver ce raccourci|Attiva o disattiva questa scorciatoia|Ativar ou desativar este atalho|Bu kısayolu aç veya kapat|Włącz lub wyłącz ten skrót|Включить или выключить это сочетание|Deze sneltoets aan- of uitzetten
Remove|Entfernen|Quitar|Supprimer|Rimuovi|Remover|Kaldır|Usuń|Удалить|Verwijderen
Nothing found|Nichts gefunden|No se encontró nada|Aucun résultat|Nessun risultato|Nada encontrado|Sonuç yok|Nic nie znaleziono|Ничего не найдено|Niets gevonden
Really reset all settings?|Wirklich alle Einstellungen zurücksetzen?|¿Restablecer todos los ajustes?|Vraiment tout réinitialiser ?|Ripristinare tutte le impostazioni?|Repor mesmo todas as definições?|Tüm ayarlar sıfırlansın mı?|Na pewno zresetować ustawienia?|Точно сбросить все настройки?|Echt alle instellingen herstellen?
Press keys …|Taste drücken …|Pulsa las teclas …|Appuyez sur les touches …|Premi i tasti …|Prima as teclas …|Tuşlara bas …|Naciśnij klawisze …|Нажмите клавиши …|Druk op toetsen …
of 12 selected|von 12 gewählt|de 12 elegidos|sur 12 choisis|di 12 scelti|de 12 escolhidos|/ 12 seçildi|z 12 wybranych|из 12 выбрано|van 12 gekozen
Ctrl|Strg|Ctrl|Ctrl|Ctrl|Ctrl|Ctrl|Ctrl|Ctrl|Ctrl
Not set|Nicht belegt|Sin asignar|Non défini|Non assegnato|Não definido|Atanmadı|Nie przypisano|Не назначено|Niet ingesteld
Searching …|Suche …|Buscando …|Recherche …|Ricerca …|A procurar …|Aranıyor …|Szukanie …|Поиск …|Zoeken …
You have the latest version ✓|Du hast die neueste Version ✓|Tienes la última versión ✓|Vous avez la dernière version ✓|Hai l’ultima versione ✓|Tem a versão mais recente ✓|En son sürümdesin ✓|Masz najnowszą wersję ✓|У вас последняя версия ✓|Je hebt de nieuwste versie ✓
Check failed|Suche fehlgeschlagen|Error al buscar|Échec de la recherche|Controllo non riuscito|Falha na procura|Denetleme başarısız|Błąd sprawdzania|Ошибка проверки|Zoeken mislukt
Only possible in the installed app|Nur in der installierten App möglich|Solo en la app instalada|Uniquement dans l’app installée|Solo nell’app installata|Só na app instalada|Yalnız kurulu uygulamada|Tylko w zainstalowanej aplikacji|Только в установленном приложении|Alleen in de geïnstalleerde app
Downloading|Lade|Descargando|Téléchargement de|Scarico|A descarregar|İndiriliyor|Pobieranie|Загрузка|Downloaden
Not checked yet|Noch nicht gesucht|Aún sin buscar|Pas encore vérifié|Non ancora controllato|Ainda não verificado|Henüz denetlenmedi|Jeszcze nie sprawdzano|Ещё не проверялось|Nog niet gezocht
Install now|Jetzt installieren|Instalar ahora|Installer maintenant|Installa ora|Instalar agora|Şimdi yükle|Zainstaluj teraz|Установить сейчас|Nu installeren
📅 Dentist|📅 Zahnarzt|📅 Dentista|📅 Dentiste|📅 Dentista|📅 Dentista|📅 Dişçi|📅 Dentysta|📅 Стоматолог|📅 Tandarts
🎉 New Year|🎉 Neujahr|🎉 Año Nuevo|🎉 Nouvel An|🎉 Capodanno|🎉 Ano Novo|🎉 Yılbaşı|🎉 Nowy Rok|🎉 Новый год|🎉 Nieuwjaar
Example song|Beispiel Song|Canción de ejemplo|Titre d’exemple|Brano di esempio|Música de exemplo|Örnek şarkı|Przykładowy utwór|Пример песни|Voorbeeldnummer
Live preview|Live-Vorschau|Vista previa|Aperçu en direct|Anteprima live|Pré-visualização|Canlı önizleme|Podgląd na żywo|Предпросмотр|Livevoorbeeld
Clock|Uhr|Reloj|Horloge|Orologio|Relógio|Saat|Zegar|Часы|Klok
12-hour clock|12-Stunden-Uhr|Reloj de 12 horas|Format 12 heures|Orologio 12 ore|Relógio de 12 horas|12 saatlik biçim|Zegar 12-godzinny|12-часовой формат|12-uursklok
Empty = automatic, or e.g. Hamburg|Leer = automatisch, sonst z. B. Hamburg|Vacío = automático, o p. ej. Hamburg|Vide = automatique, ou p. ex. Hamburg|Vuoto = automatico, o es. Hamburg|Vazio = automático, ou ex. Hamburg|Boş = otomatik, ya da örn. Hamburg|Puste = automatycznie lub np. Hamburg|Пусто = авто или напр. Hamburg|Leeg = automatisch, of bijv. Hamburg
is ready|ist bereit|está listo|est prêt|è pronto|está pronta|hazır|jest gotowa|готова|is klaar
of|von|de|sur|di|de|/|z|из|van
Language|Sprache|Idioma|Langue|Lingua|Idioma|Dil|Język|Язык|Taal
Island and settings|Insel und Einstellungen|Isla y ajustes|Île et réglages|Isola e impostazioni|Ilha e definições|Ada ve ayarlar|Wyspa i ustawienia|Остров и настройки|Eiland en instellingen
Version|Version|Versión|Version|Versione|Versão|Sürüm|Wersja|Версия|Versie
System sounds|Systemklänge|Sonidos del sistema|Sons système|Suoni di sistema|Sons do sistema|Sistem sesleri|Dźwięki systemowe|Системные звуки|Systeemgeluiden
25 minutes of work, 5 minutes of break, alternating|25 Minuten arbeiten, 5 Minuten Pause, im Wechsel|25 min de trabajo y 5 de pausa, alternando|25 min de travail, 5 de pause, en alternance|25 minuti di lavoro e 5 di pausa, alternati|25 min de trabalho e 5 de pausa, alternados|25 dk çalışma, 5 dk mola, sırayla|25 minut pracy, 5 minut przerwy, na zmianę|25 минут работы и 5 минут отдыха по очереди|25 minuten werken, 5 minuten pauze, om en om
Breathe for 5 minutes|5 Minuten durchatmen|Respira 5 minutos|Soufflez 5 minutes|Respira per 5 minuti|Respire 5 minutos|5 dakika soluklan|Odetchnij 5 minut|5 минут передышки|5 minuten op adem komen
25 minutes of focus|25 Minuten Konzentration|25 minutos de concentración|25 minutes de concentration|25 minuti di concentrazione|25 minutos de foco|25 dakika odaklanma|25 minut skupienia|25 минут фокуса|25 minuten focus
word-exact|wortgenau|exacto por palabra|mot à mot|parola per parola|exato por palavra|kelime hassas|co do słowa|по словам|per woord
line-exact|zeilengenau|exacto por verso|ligne par ligne|riga per riga|exato por linha|satır hassas|co do wersu|по строкам|per regel
copied|kopiert|copiado|copié|copiato|copiado|kopyalandı|skopiowano|скопировано|gekopieerd
Password|Passwort|Contraseña|Mot de passe|Password|Palavra-passe|Parola|Hasło|Пароль|Wachtwoord
Unlock|Entsperren|Desbloquear|Déverrouiller|Sblocca|Desbloquear|Kilidi aç|Odblokuj|Разблокировать|Ontgrendelen
Wrong password|Falsches Passwort|Contraseña incorrecta|Mot de passe incorrect|Password errata|Palavra-passe errada|Yanlış parola|Błędne hasło|Неверный пароль|Verkeerd wachtwoord
Sleep timer|Schlaf-Timer|Temporizador de sueño|Minuterie de sommeil|Timer di spegnimento|Temporizador para dormir|Uyku zamanlayıcısı|Timer uśpienia|Таймер сна|Slaaptimer
Converter|Umrechner|Conversor|Convertisseur|Convertitore|Conversor|Dönüştürücü|Przelicznik|Конвертер|Omrekenen
QR code|QR-Code|Código QR|Code QR|Codice QR|Código QR|QR kodu|Kod QR|QR-код|QR-code
Snippets|Textbausteine|Fragmentos|Extraits|Frammenti|Fragmentos|Metin parçaları|Fragmenty|Заготовки|Snippets
Music history|Musikverlauf|Historial de música|Historique musical|Cronologia musicale|Histórico de música|Müzik geçmişi|Historia muzyki|История музыки|Afgespeeld
Breathing|Atmen|Respiración|Respiration|Respirazione|Respiração|Nefes|Oddech|Дыхание|Ademhaling
Stay awake|Wach bleiben|Mantener activo|Rester éveillé|Resta attivo|Manter ativo|Uyanık tut|Nie usypiaj|Не засыпать|Wakker blijven
Screen stays on|Bildschirm bleibt an|La pantalla sigue encendida|L’écran reste allumé|Lo schermo resta acceso|O ecrã fica ligado|Ekran açık kalacak|Ekran pozostaje włączony|Экран не погаснет|Scherm blijft aan
Screen can turn off again|Bildschirm darf wieder ausgehen|La pantalla puede apagarse de nuevo|L’écran peut de nouveau s’éteindre|Lo schermo può spegnersi di nuovo|O ecrã pode voltar a desligar|Ekran yeniden kapanabilir|Ekran może znów się wyłączać|Экран снова может гаснуть|Scherm mag weer uitgaan
Pick a time|Zeit wählen|Elige un tiempo|Choisissez une durée|Scegli un tempo|Escolha um tempo|Süre seç|Wybierz czas|Выберите время|Kies een tijd
Shutting down …|PC fährt herunter …|Apagando …|Arrêt en cours …|Spegnimento …|A encerrar …|Kapatılıyor …|Zamykanie …|Выключение …|Afsluiten …
Sleep timer started|Schlaf-Timer läuft|Temporizador de sueño iniciado|Minuterie de sommeil lancée|Timer di spegnimento avviato|Temporizador iniciado|Uyku zamanlayıcısı başladı|Timer uśpienia uruchomiony|Таймер сна запущен|Slaaptimer gestart
Shutting down in 1 minute|PC fährt in 1 Minute herunter|Se apagará en 1 minuto|Arrêt dans 1 minute|Spegnimento tra 1 minuto|Encerra em 1 minuto|1 dakika içinde kapanacak|Zamknięcie za 1 minutę|Выключение через 1 минуту|Afsluiten over 1 minuut
Cancel it in Apps › Sleep timer|Abbrechen unter Apps › Schlaf-Timer|Cancélalo en Apps › Temporizador de sueño|Annulez dans Apps › Minuterie de sommeil|Annulla in App › Timer di spegnimento|Cancele em Apps › Temporizador para dormir|Uygulamalar › Uyku zamanlayıcısı'ndan iptal et|Anuluj w Aplikacje › Timer uśpienia|Отмена: Приложения › Таймер сна|Annuleer via Apps › Slaaptimer
Sleep timer finished|Schlaf-Timer abgelaufen|Temporizador de sueño terminado|Minuterie de sommeil terminée|Timer di spegnimento terminato|Temporizador terminado|Uyku zamanlayıcısı bitti|Timer uśpienia zakończony|Таймер сна завершён|Slaaptimer afgelopen
Pause music|Musik pausieren|Pausar música|Mettre en pause|Pausa musica|Pausar música|Müziği duraklat|Wstrzymaj muzykę|Пауза музыки|Muziek pauzeren
Lock PC|PC sperren|Bloquear PC|Verrouiller le PC|Blocca PC|Bloquear PC|Bilgisayarı kilitle|Zablokuj PC|Заблокировать ПК|Pc vergrendelen
Shut down|Herunterfahren|Apagar|Éteindre|Spegni|Encerrar|Kapat|Wyłącz|Выключить|Afsluiten
Swap|Tauschen|Intercambiar|Inverser|Scambia|Trocar|Değiştir|Zamień|Поменять|Wisselen
Length|Länge|Longitud|Longueur|Lunghezza|Comprimento|Uzunluk|Długość|Длина|Lengte
Weight|Gewicht|Peso|Poids|Peso|Peso|Ağırlık|Waga|Вес|Gewicht
Temperature|Temperatur|Temperatura|Température|Temperatura|Temperatura|Sıcaklık|Temperatura|Температура|Temperatuur
Data|Daten|Datos|Données|Dati|Dados|Veri|Dane|Данные|Data
Speed|Tempo|Velocidad|Vitesse|Velocità|Velocidade|Hız|Prędkość|Скорость|Snelheid
Capacity|Volumen|Capacidad|Capacité|Capacità|Capacidade|Hacim|Pojemność|Объём|Inhoud
Text or link|Text oder Link|Texto o enlace|Texte ou lien|Testo o link|Texto ou ligação|Metin veya bağlantı|Tekst lub link|Текст или ссылка|Tekst of link
From clipboard|Aus Zwischenablage|Del portapapeles|Du presse-papiers|Dagli appunti|Da área de transferência|Panodan|Ze schowka|Из буфера|Van klembord
The code appears here|Hier erscheint der Code|El código aparece aquí|Le code apparaît ici|Il codice appare qui|O código aparece aqui|Kod burada görünür|Tutaj pojawi się kod|Здесь появится код|De code verschijnt hier
Text is too long|Text ist zu lang|El texto es demasiado largo|Le texte est trop long|Il testo è troppo lungo|O texto é demasiado longo|Metin çok uzun|Tekst jest za długi|Текст слишком длинный|Tekst is te lang
Clipboard is empty|Zwischenablage ist leer|El portapapeles está vacío|Le presse-papiers est vide|Gli appunti sono vuoti|A área de transferência está vazia|Pano boş|Schowek jest pusty|Буфер обмена пуст|Klembord is leeg
New snippet + Enter|Neuer Textbaustein + Enter|Nuevo fragmento + Intro|Nouvel extrait + Entrée|Nuovo frammento + Invio|Novo fragmento + Enter|Yeni parça + Enter|Nowy fragment + Enter|Новая заготовка + Enter|Nieuw fragment + Enter
Save texts you type often|Speichere Texte, die du oft tippst|Guarda textos que escribes a menudo|Enregistrez vos textes fréquents|Salva i testi che scrivi spesso|Guarde textos que escreve muitas vezes|Sık yazdığın metinleri kaydet|Zapisz często wpisywane teksty|Сохраняйте частые тексты|Bewaar teksten die je vaak typt
Clear history|Verlauf löschen|Borrar historial|Effacer l’historique|Cancella cronologia|Limpar histórico|Geçmişi temizle|Wyczyść historię|Очистить историю|Geschiedenis wissen
Songs you play show up here|Gespielte Lieder erscheinen hier|Las canciones que escuches aparecen aquí|Les titres écoutés apparaissent ici|I brani ascoltati appaiono qui|As músicas ouvidas aparecem aqui|Çaldığın şarkılar burada görünür|Tu pojawią się odtwarzane utwory|Здесь появятся сыгранные песни|Afgespeelde nummers verschijnen hier
Breathe in|Einatmen|Inspira|Inspirez|Inspira|Inspire|Nefes al|Wdech|Вдох|Adem in
Hold|Halten|Aguanta|Retenez|Trattieni|Segure|Tut|Wstrzymaj|Задержка|Vasthouden
Breathe out|Ausatmen|Espira|Expirez|Espira|Expire|Nefes ver|Wydech|Выдох|Adem uit
Well done|Gut gemacht|Bien hecho|Bien joué|Ben fatto|Muito bem|Aferin|Dobra robota|Отлично|Goed gedaan
Hide until the call ends|Ausblenden bis zum Anrufende|Ocultar hasta que termine la llamada|Masquer jusqu’à la fin de l’appel|Nascondi fino a fine chiamata|Ocultar até a chamada terminar|Arama bitene kadar gizle|Ukryj do końca rozmowy|Скрыть до конца звонка|Verbergen tot het gesprek eindigt
Microphone shortcut|Mikrofon-Tastenkürzel|Atajo del micrófono|Raccourci du micro|Scorciatoia microfono|Atalho do microfone|Mikrofon kısayolu|Skrót mikrofonu|Клавиши микрофона|Sneltoets microfoon
Ctrl+Alt+K turns the microphone off and on|Strg+Alt+K schaltet das Mikrofon aus und ein|Ctrl+Alt+K apaga y enciende el micrófono|Ctrl+Alt+K coupe et réactive le micro|Ctrl+Alt+K spegne e riaccende il microfono|Ctrl+Alt+K desliga e liga o microfone|Ctrl+Alt+K mikrofonu kapatıp açar|Ctrl+Alt+K wyłącza i włącza mikrofon|Ctrl+Alt+K выключает и включает микрофон|Ctrl+Alt+K zet de microfoon uit en aan
Location dot|Standort-Punkt|Punto de ubicación|Point de localisation|Punto posizione|Ponto de localização|Konum noktası|Kropka lokalizacji|Точка геолокации|Locatiestip
Blue dot while an app uses your location|Blauer Punkt, wenn eine App deinen Standort nutzt|Punto azul mientras una app usa tu ubicación|Point bleu quand une appli utilise votre position|Punto blu quando un’app usa la tua posizione|Ponto azul enquanto uma app usa a sua localização|Bir uygulama konumunu kullanırken mavi nokta|Niebieska kropka, gdy aplikacja używa lokalizacji|Синяя точка, пока приложение использует геолокацию|Blauwe stip als een app je locatie gebruikt
Statistics|Statistik|Estadísticas|Statistiques|Statistiche|Estatísticas|İstatistik|Statystyki|Статистика|Statistieken
PCs using the app|PCs, die die App nutzen|PCs que usan la app|PC utilisant l’appli|PC che usano l’app|PCs que usam a app|Uygulamayı kullanan bilgisayarlar|Komputery z aplikacją|ПК с приложением|Pc’s met de app
Estimate from recent update downloads|Schätzung aus den letzten Update-Downloads|Estimación según las últimas actualizaciones|Estimation d’après les dernières mises à jour|Stima dagli ultimi aggiornamenti|Estimativa pelas últimas atualizações|Son güncelleme indirmelerinden tahmin|Szacunek z ostatnich aktualizacji|Оценка по последним обновлениям|Schatting op basis van recente updates
Downloads in total|Downloads insgesamt|Descargas en total|Téléchargements au total|Download totali|Transferências no total|Toplam indirme|Pobrania łącznie|Всего загрузок|Downloads in totaal
All versions, updates included|Alle Versionen, mit Updates|Todas las versiones, con actualizaciones|Toutes les versions, mises à jour comprises|Tutte le versioni, aggiornamenti inclusi|Todas as versões, com atualizações|Tüm sürümler, güncellemeler dahil|Wszystkie wersje, z aktualizacjami|Все версии, включая обновления|Alle versies, inclusief updates
Online right now|Gerade online|En línea ahora|En ligne maintenant|Online adesso|Online agora|Şu anda çevrimiçi|Teraz online|Сейчас в сети|Nu online
Updates every 30 seconds|Aktualisiert alle 30 Sekunden|Se actualiza cada 30 segundos|Actualisé toutes les 30 secondes|Si aggiorna ogni 30 secondi|Atualiza a cada 30 segundos|30 saniyede bir güncellenir|Odświeża co 30 sekund|Обновляется каждые 30 секунд|Ververst elke 30 seconden
Count this PC|Diesen PC mitzählen|Contar este PC|Compter ce PC|Conta questo PC|Contar este PC|Bu bilgisayarı say|Licz ten komputer|Учитывать этот ПК|Deze pc meetellen
Lower values let the desktop shine through|Niedrigere Werte lassen den Desktop durchscheinen|Los valores bajos dejan ver el escritorio|Les valeurs basses laissent voir le bureau|Valori bassi lasciano intravedere il desktop|Valores baixos deixam ver o ambiente de trabalho|Düşük değerlerde masaüstü arkadan görünür|Niższe wartości prześwitują pulpit|При низких значениях виден рабочий стол|Bij lage waarden schijnt het bureaublad door
Anonymous: others never see your IP, only a random number is counted|Anonym: Andere sehen deine IP nie, gezählt wird nur eine Zufallsnummer|Anónimo: los demás nunca ven tu IP, solo se cuenta un número aleatorio|Anonyme : les autres ne voient jamais ton IP, seul un numéro aléatoire est compté|Anonimo: gli altri non vedono mai il tuo IP, si conta solo un numero casuale|Anónimo: os outros nunca veem o teu IP, só se conta um número aleatório|Anonim: başkaları IP adresini asla görmez, yalnızca rastgele bir numara sayılır|Anonimowo: inni nigdy nie widzą Twojego IP, liczona jest tylko losowa liczba|Анонимно: другие никогда не видят ваш IP, считается только случайный номер|Anoniem: anderen zien je IP nooit, alleen een willekeurig nummer wordt geteld
New message|Neue Nachricht|Mensaje nuevo|Nouveau message|Nuovo messaggio|Nova mensagem|Yeni mesaj|Nowa wiadomość|Новое сообщение|Nieuw bericht
Enter a place in the settings|Ort in den Einstellungen eintragen|Indica un lugar en los ajustes|Saisis un lieu dans les réglages|Inserisci un luogo nelle impostazioni|Indica um local nas definições|Ayarlardan bir yer gir|Wpisz miejscowość w ustawieniach|Укажите город в настройках|Vul een plaats in bij de instellingen
Really quit the island?|Insel wirklich beenden?|¿Cerrar la isla?|Vraiment quitter l’île ?|Chiudere davvero l’isola?|Sair mesmo da ilha?|Ada gerçekten kapatılsın mı?|Na pewno zamknąć wyspę?|Точно закрыть остров?|Het eiland echt afsluiten?
Saved ✓|Gespeichert ✓|Guardado ✓|Enregistré ✓|Salvato ✓|Guardado ✓|Kaydedildi ✓|Zapisano ✓|Сохранено ✓|Opgeslagen ✓
Loaded ✓|Geladen ✓|Cargado ✓|Chargé ✓|Caricato ✓|Carregado ✓|Yüklendi ✓|Wczytano ✓|Загружено ✓|Geladen ✓
Failed|Fehlgeschlagen|Error|Échec|Non riuscito|Falhou|Başarısız|Nie udało się|Не удалось|Mislukt
Overview|Übersicht|Resumen|Aperçu|Panoramica|Visão geral|Genel bakış|Przegląd|Обзор|Overzicht
Design|Design|Diseño|Design|Design|Design|Tasarım|Wygląd|Дизайн|Design
Features|Funktionen|Funciones|Fonctions|Funzioni|Funções|Özellikler|Funkcje|Функции|Functies
Big island|Große Insel|Isla grande|Grande île|Isola grande|Ilha grande|Büyük ada|Duża wyspa|Большой остров|Groot eiland
Weather & privacy|Wetter & Datenschutz|Tiempo y privacidad|Météo et confidentialité|Meteo e privacy|Tempo e privacidade|Hava ve gizlilik|Pogoda i prywatność|Погода и приватность|Weer & privacy
Shortcuts|Tastenkürzel|Atajos|Raccourcis|Scorciatoie|Atalhos|Kısayollar|Skróty|Горячие клавиши|Sneltoetsen
Profiles, quick settings and every area|Profile, Schnelleinstellungen und alle Bereiche|Perfiles, ajustes rápidos y todas las secciones|Profils, réglages rapides et toutes les rubriques|Profili, impostazioni rapide e tutte le sezioni|Perfis, definições rápidas e todas as áreas|Profiller, hızlı ayarlar ve tüm bölümler|Profile, szybkie ustawienia i wszystkie działy|Профили, быстрые настройки и все разделы|Profielen, snelle instellingen en alle onderdelen
Profiles|Profile|Perfiles|Profils|Profili|Perfis|Profiller|Profile|Профили|Profielen
Standard|Standard|Estándar|Standard|Standard|Padrão|Standart|Standardowy|Стандарт|Standaard
The normal settings again|Wieder die normalen Einstellungen|Vuelve a los ajustes normales|Revient aux réglages normaux|Torna alle impostazioni normali|Volta às definições normais|Normal ayarlara döner|Znów zwykłe ustawienia|Снова обычные настройки|Weer de normale instellingen
Minimal|Minimal|Mínimo|Minimal|Minimale|Mínimo|Sade|Minimalny|Минимум|Minimaal
Calm and plain, no effects|Ruhig und schlicht, ohne Effekte|Tranquilo y sencillo, sin efectos|Calme et sobre, sans effets|Calmo e semplice, senza effetti|Calmo e simples, sem efeitos|Sakin ve sade, efektsiz|Spokojnie i prosto, bez efektów|Спокойно и просто, без эффектов|Rustig en eenvoudig, zonder effecten
Gaming|Gaming|Juegos|Jeux|Gioco|Jogos|Oyun|Gry|Игры|Gamen
No banners and popups|Keine Banner und Einblendungen|Sin avisos ni ventanas emergentes|Ni bannières ni pop-ups|Niente banner né popup|Sem avisos nem pop-ups|Bildirim ve açılır pencere yok|Bez banerów i okienek|Без баннеров и всплывающих окон|Geen banners en pop-ups
Quiet, with break reminder|Leise, mit Pausen-Erinnerung|Silencioso, con aviso de pausa|Au calme, avec rappel de pause|Silenzioso, con promemoria pausa|Silencioso, com lembrete de pausa|Sessiz, mola hatırlatıcılı|Cicho, z przypomnieniem o przerwie|Тихо, с напоминанием о перерыве|Stil, met pauzeherinnering
Everything on|Alles an|Todo activado|Tout activé|Tutto attivo|Tudo ligado|Hepsi açık|Wszystko włączone|Всё включено|Alles aan
All effects and popups|Alle Effekte und Einblendungen|Todos los efectos y avisos|Tous les effets et pop-ups|Tutti gli effetti e i popup|Todos os efeitos e pop-ups|Tüm efektler ve açılır pencereler|Wszystkie efekty i okienka|Все эффекты и всплывающие окна|Alle effecten en pop-ups
One click changes several settings at once.|Ein Klick stellt mehrere Einstellungen auf einmal um.|Un clic cambia varios ajustes a la vez.|Un clic change plusieurs réglages à la fois.|Un clic cambia più impostazioni insieme.|Um clique muda várias definições de uma vez.|Tek tıkla birkaç ayar birden değişir.|Jedno kliknięcie zmienia kilka ustawień naraz.|Один щелчок меняет сразу несколько настроек.|Eén klik verandert meerdere instellingen tegelijk.
Quick settings|Schnelleinstellungen|Ajustes rápidos|Réglages rapides|Impostazioni rapide|Definições rápidas|Hızlı ayarlar|Szybkie ustawienia|Быстрые настройки|Snelle instellingen
All areas|Alle Bereiche|Todas las secciones|Toutes les rubriques|Tutte le sezioni|Todas as áreas|Tüm bölümler|Wszystkie działy|Все разделы|Alle onderdelen
Font, corners, glow and decoration|Schrift, Ecken, Leuchten und Deko|Fuente, esquinas, brillo y adornos|Police, coins, halo et décorations|Carattere, angoli, bagliore e decorazioni|Letra, cantos, brilho e decoração|Yazı tipi, köşeler, ışıltı ve süsler|Czcionka, rogi, poświata i ozdoby|Шрифт, углы, свечение и украшения|Lettertype, hoeken, gloed en versiering
Tabs, start page, quick toggles and timers|Reiter, Startseite, Schnellschalter und Timer|Pestañas, inicio, accesos rápidos y temporizadores|Onglets, accueil, raccourcis et minuteurs|Schede, home, comandi rapidi e timer|Separadores, início, atalhos e temporizadores|Sekmeler, ana sayfa, hızlı anahtarlar ve zamanlayıcılar|Karty, strona główna, przełączniki i minutniki|Вкладки, главная, переключатели и таймеры|Tabbladen, startpagina, snelknoppen en timers
Location, units, clipboard and what leaves your PC|Ort, Einheiten, Zwischenablage und was deinen PC verlässt|Lugar, unidades, portapapeles y qué sale de tu PC|Lieu, unités, presse-papiers et ce qui quitte ton PC|Luogo, unità, appunti e cosa esce dal tuo PC|Local, unidades, área de transferência e o que sai do teu PC|Konum, birimler, pano ve bilgisayarından çıkanlar|Lokalizacja, jednostki, schowek i co opuszcza komputer|Город, единицы, буфер обмена и что покидает ваш ПК|Plaats, eenheden, klembord en wat je pc verlaat
Keys that work everywhere in Windows|Tasten, die überall in Windows funktionieren|Teclas que funcionan en todo Windows|Des touches qui marchent partout dans Windows|Tasti che funzionano ovunque in Windows|Teclas que funcionam em todo o Windows|Windows’un her yerinde çalışan tuşlar|Klawisze działające w całym Windows|Клавиши, работающие везде в Windows|Toetsen die overal in Windows werken
Language, startup, screen and position|Sprache, Start, Bildschirm und Position|Idioma, arranque, pantalla y posición|Langue, démarrage, écran et position|Lingua, avvio, schermo e posizione|Idioma, arranque, ecrã e posição|Dil, başlangıç, ekran ve konum|Język, start, ekran i położenie|Язык, запуск, экран и положение|Taal, opstarten, scherm en positie
Version, backup, log, reset|Version, Sicherung, Protokoll, Zurücksetzen|Versión, copia, registro y restablecer|Version, sauvegarde, journal, réinitialisation|Versione, backup, registro, ripristino|Versão, cópia, registo e reposição|Sürüm, yedek, günlük, sıfırlama|Wersja, kopia, dziennik, reset|Версия, копия, журнал, сброс|Versie, back-up, logboek, herstellen
Reset to default|Auf Standard zurücksetzen|Restablecer valor predeterminado|Valeur par défaut|Ripristina predefinito|Repor predefinição|Varsayılana döndür|Przywróć domyślne|Вернуть по умолчанию|Standaardwaarde herstellen
Font|Schrift|Fuente|Police|Carattere|Letra|Yazı tipi|Czcionka|Шрифт|Lettertype
Outline|Umriss|Contorno|Contour|Contorno|Contorno|Dış hat|Obrys|Контур|Omtrek
Corners|Ecken|Esquinas|Coins|Angoli|Cantos|Köşeler|Rogi|Углы|Hoeken
Round|Rund|Redondas|Arrondis|Tondi|Redondos|Yuvarlak|Okrągłe|Круглые|Rond
Soft|Weich|Suaves|Doux|Morbidi|Suaves|Yumuşak|Łagodne|Мягкие|Zacht
Square|Eckig|Rectas|Carrés|Squadrati|Retos|Köşeli|Kanciaste|Прямые|Hoekig
Shadow|Schatten|Sombra|Ombre|Ombra|Sombra|Gölge|Cień|Тень|Schaduw
Normal|Normal|Normal|Normal|Normale|Normal|Normal|Zwykły|Обычный|Normaal
Strong|Stark|Fuerte|Forte|Forte|Forte|Güçlü|Mocny|Сильная|Sterk
Thin border|Dünner Rahmen|Borde fino|Bordure fine|Bordo sottile|Contorno fino|İnce kenarlık|Cienka ramka|Тонкая рамка|Dunne rand
Glow|Leuchten|Brillo|Halo|Bagliore|Brilho|Işıltı|Poświata|Свечение|Gloed
Light in the accent color around the island|Licht in der Akzentfarbe rund um die Insel|Luz del color de acento alrededor de la isla|Lumière de la couleur d’accent autour de l’île|Luce del colore d’accento intorno all’isola|Luz na cor de destaque à volta da ilha|Adanın çevresinde vurgu renginde ışık|Światło w kolorze akcentu wokół wyspy|Свет акцентного цвета вокруг острова|Licht in de accentkleur rond het eiland
Surface|Oberfläche|Superficie|Surface|Superficie|Superfície|Yüzey|Powierzchnia|Поверхность|Oppervlak
Decoration|Deko|Adornos|Décorations|Decorazioni|Decoração|Süsleme|Ozdoby|Украшения|Versiering
Countdown|Countdown|Cuenta atrás|Compte à rebours|Conto alla rovescia|Contagem decrescente|Geri sayım|Odliczanie|Отсчёт|Aftellen
Animations|Animationen|Animaciones|Animations|Animazioni|Animações|Animasyonlar|Animacje|Анимации|Animaties
In the island and in this window|In der Insel und in diesem Fenster|En la isla y en esta ventana|Dans l’île et dans cette fenêtre|Nell’isola e in questa finestra|Na ilha e nesta janela|Adada ve bu pencerede|Na wyspie i w tym oknie|В острове и в этом окне|In het eiland en in dit venster
normal|normal|normal|normale|normale|normal|normal|zwykła|обычная|normaal
Wait before opening|Warten vor dem Öffnen|Esperar antes de abrir|Délai avant ouverture|Attesa prima di aprire|Esperar antes de abrir|Açılmadan önce bekle|Opóźnienie otwarcia|Задержка перед открытием|Wachten voor het openen
So it does not open by accident|Damit sie nicht aus Versehen aufgeht|Para que no se abra sin querer|Pour éviter une ouverture involontaire|Così non si apre per sbaglio|Para não abrir sem querer|Yanlışlıkla açılmasın diye|Żeby nie otwierała się przypadkiem|Чтобы не открывался случайно|Zodat hij niet per ongeluk opengaat
instantly|sofort|al instante|immédiat|subito|imediato|hemen|od razu|сразу|direct
Mouse on the capsule|Maus auf der Kapsel|Ratón sobre la cápsula|Souris sur la capsule|Mouse sulla capsula|Rato sobre a cápsula|Kapsülde fare|Mysz na kapsule|Мышь на капсуле|Muis op de capsule
Mouse wheel|Mausrad|Rueda del ratón|Molette|Rotellina|Roda do rato|Fare tekerleği|Kółko myszy|Колёсико мыши|Scrollwiel
Skip songs|Lied wechseln|Cambiar de canción|Changer de morceau|Cambia brano|Mudar de música|Şarkı değiştir|Zmiana utworu|Переключать треки|Nummer wisselen
Volume step|Lautstärke-Schritt|Paso de volumen|Pas de volume|Passo del volume|Passo do volume|Ses adımı|Skok głośności|Шаг громкости|Volumestap
Middle click|Mittlere Maustaste|Clic central|Clic milieu|Clic centrale|Clique do meio|Orta tık|Środkowy przycisk|Средняя кнопка|Middelste muisknop
Right click|Rechtsklick|Clic derecho|Clic droit|Clic destro|Clique direito|Sağ tık|Prawy przycisk|Правая кнопка|Rechtermuisknop
Play or pause|Wiedergabe oder Pause|Reproducir o pausar|Lecture ou pause|Riproduci o pausa|Reproduzir ou pausar|Oynat veya duraklat|Odtwarzaj lub wstrzymaj|Пуск или пауза|Afspelen of pauzeren
Next song|Nächstes Lied|Siguiente canción|Morceau suivant|Brano successivo|Música seguinte|Sonraki şarkı|Następny utwór|Следующий трек|Volgend nummer
Mute sound|Ton aus|Silenciar sonido|Couper le son|Disattiva audio|Silenciar som|Sesi kapat|Wycisz dźwięk|Выключить звук|Geluid dempen
Microphone on or off|Mikrofon an oder aus|Activar o desactivar micrófono|Activer ou couper le micro|Microfono acceso o spento|Ligar ou desligar o microfone|Mikrofonu aç veya kapat|Włącz lub wyłącz mikrofon|Вкл. или выкл. микрофон|Microfoon aan of uit
Screenshot|Screenshot|Captura de pantalla|Capture d’écran|Screenshot|Captura de ecrã|Ekran görüntüsü|Zrzut ekranu|Снимок экрана|Schermafbeelding
Nothing|Nichts|Nada|Rien|Niente|Nada|Hiçbir şey|Nic|Ничего|Niets
Tabs|Reiter|Pestañas|Onglets|Schede|Separadores|Sekmeler|Karty|Вкладки|Tabbladen
Start and Apps are always there.|Start und Apps sind immer da.|Inicio y Apps están siempre.|Accueil et Applis restent toujours.|Home e App ci sono sempre.|Início e Apps estão sempre presentes.|Başlangıç ve Uygulamalar her zaman var.|Start i Aplikacje są zawsze.|«Старт» и «Приложения» есть всегда.|Start en Apps zijn er altijd.
On opening|Beim Öffnen|Al abrir|À l’ouverture|All’apertura|Ao abrir|Açılışta|Po otwarciu|При открытии|Bij openen
Apps|Apps|Apps|Applis|App|Apps|Uygulamalar|Aplikacje|Приложения|Apps
Clock and date|Uhr und Datum|Reloj y fecha|Heure et date|Ora e data|Relógio e data|Saat ve tarih|Zegar i data|Часы и дата|Klok en datum
Music player|Musikplayer|Reproductor de música|Lecteur de musique|Lettore musicale|Leitor de música|Müzik çalar|Odtwarzacz muzyki|Музыкальный плеер|Muziekspeler
Volume slider|Lautstärkeregler|Control de volumen|Curseur de volume|Cursore del volume|Controlo de volume|Ses kaydırıcısı|Suwak głośności|Ползунок громкости|Volumeschuif
CPU and memory|CPU und Arbeitsspeicher|CPU y memoria|Processeur et mémoire|CPU e memoria|CPU e memória|İşlemci ve bellek|Procesor i pamięć|ЦП и память|CPU en geheugen
Editor|Editor|Editor|Éditeur|Editor|Editor|Düzenleyici|Edytor|Редактор|Editor
Text size|Textgröße|Tamaño del texto|Taille du texte|Dimensione del testo|Tamanho do texto|Metin boyutu|Rozmiar tekstu|Размер текста|Tekstgrootte
Small|Klein|Pequeño|Petit|Piccolo|Pequeno|Küçük|Mały|Мелкий|Klein
Large|Groß|Grande|Grand|Grande|Grande|Büyük|Duży|Крупный|Groot
Color of the sung words|Farbe der gesungenen Wörter|Color de las palabras cantadas|Couleur des mots chantés|Colore delle parole cantate|Cor das palavras cantadas|Söylenen kelimelerin rengi|Kolor śpiewanych słów|Цвет спетых слов|Kleur van gezongen woorden
White|Weiß|Blanco|Blanc|Bianco|Branco|Beyaz|Biały|Белый|Wit
From cover|Vom Cover|De la portada|De la pochette|Dalla copertina|Da capa|Kapaktan|Z okładki|С обложки|Van de hoes
Banner|Banner|Aviso|Bannière|Banner|Aviso|Bildirim şeridi|Baner|Баннер|Banner
Content of the banner|Inhalt im Banner|Contenido del aviso|Contenu de la bannière|Contenuto del banner|Conteúdo do aviso|Bildirimin içeriği|Treść banera|Содержимое баннера|Inhoud van de banner
Hide texts if others can see your screen|Texte verbergen, wenn andere auf deinen Bildschirm sehen|Oculta textos si otros ven tu pantalla|Masque les textes si d’autres voient ton écran|Nascondi i testi se altri vedono lo schermo|Esconde textos se outros virem o teu ecrã|Ekranını başkaları görüyorsa metinleri gizle|Ukryj treść, gdy inni widzą ekran|Скройте тексты, если экран видят другие|Verberg teksten als anderen je scherm zien
Everything|Alles|Todo|Tout|Tutto|Tudo|Hepsi|Wszystko|Всё|Alles
Sender only|Nur Absender|Solo remitente|Expéditeur seul|Solo mittente|Só o remetente|Yalnız gönderen|Tylko nadawca|Только отправитель|Alleen afzender
App only|Nur App|Solo la app|Application seule|Solo l’app|Só a app|Yalnız uygulama|Tylko aplikacja|Только приложение|Alleen app
Stays for|Bleibt für|Se muestra|Reste affichée|Resta per|Fica durante|Kalma süresi|Widoczny przez|Показывается|Blijft staan
Quiet hours|Ruhezeiten|Horas de silencio|Heures calmes|Ore silenziose|Horas de silêncio|Sessiz saatler|Godziny ciszy|Тихие часы|Stille uren
Quiet hours on|Ruhezeiten an|Activar horas de silencio|Activer les heures calmes|Attiva ore silenziose|Ativar horas de silêncio|Sessiz saatler açık|Włącz godziny ciszy|Включить тихие часы|Stille uren aan
No banners during this time|In dieser Zeit keine Banner|Sin avisos en ese tiempo|Pas de bannières pendant ce temps|Niente banner in quell’orario|Sem avisos nesse período|Bu sürede bildirim yok|Bez banerów w tym czasie|В это время без баннеров|Geen banners in deze tijd
From|Von|Desde|De|Dalle|Das|Başlangıç|Od|С|Van
Until|Bis|Hasta|À|Alle|Às|Bitiş|Do|До|Tot
Find the place automatically|Ort automatisch finden|Buscar el lugar automáticamente|Trouver le lieu automatiquement|Trova il luogo automaticamente|Encontrar o local automaticamente|Konumu otomatik bul|Znajdź miejscowość automatycznie|Определять город автоматически|Plaats automatisch zoeken
Your IP address is sent to geojs.io|Dafür geht deine IP-Adresse an geojs.io|Tu dirección IP se envía a geojs.io|Ton adresse IP est envoyée à geojs.io|Il tuo indirizzo IP viene inviato a geojs.io|O teu endereço IP é enviado para geojs.io|IP adresin geojs.io’ya gönderilir|Twój adres IP trafia do geojs.io|Ваш IP-адрес отправляется на geojs.io|Je IP-adres gaat naar geojs.io
Fahrenheit|Fahrenheit|Fahrenheit|Fahrenheit|Fahrenheit|Fahrenheit|Fahrenheit|Fahrenheit|Фаренгейт|Fahrenheit
What leaves your PC|Was deinen PC verlässt|Qué sale de tu PC|Ce qui quitte ton PC|Cosa esce dal tuo PC|O que sai do teu PC|Bilgisayarından çıkanlar|Co opuszcza twój komputer|Что покидает ваш ПК|Wat je pc verlaat
Weather comes from open-meteo.com. Updates come from GitHub.|Das Wetter kommt von open-meteo.com, Updates kommen von GitHub.|El tiempo viene de open-meteo.com y las actualizaciones de GitHub.|La météo vient d’open-meteo.com, les mises à jour de GitHub.|Il meteo viene da open-meteo.com, gli aggiornamenti da GitHub.|O tempo vem de open-meteo.com e as atualizações do GitHub.|Hava durumu open-meteo.com’dan, güncellemeler GitHub’dan gelir.|Pogoda pochodzi z open-meteo.com, aktualizacje z GitHuba.|Погода берётся с open-meteo.com, обновления — с GitHub.|Het weer komt van open-meteo.com, updates van GitHub.
Another program already uses these keys|Ein anderes Programm nutzt diese Tasten schon|Otro programa ya usa estas teclas|Un autre programme utilise déjà ces touches|Un altro programma usa già questi tasti|Outro programa já usa estas teclas|Başka bir program bu tuşları kullanıyor|Inny program używa już tych klawiszy|Другая программа уже использует эти клавиши|Een ander programma gebruikt deze toetsen al
Hide permanently|Dauerhaft verstecken|Ocultar permanentemente|Masquer en permanence|Nascondi sempre|Ocultar permanentemente|Kalıcı olarak gizle|Ukryj na stałe|Скрыть насовсем|Blijvend verbergen
Media and sound|Musik und Ton|Multimedia y sonido|Média et son|Media e audio|Multimédia e som|Medya ve ses|Media i dźwięk|Медиа и звук|Media en geluid
Click a field, then press the keys together with Ctrl or Alt. Esc cancels.|Feld anklicken, dann die Tasten zusammen mit Strg oder Alt drücken. Esc bricht ab.|Haz clic en un campo y pulsa las teclas junto con Ctrl o Alt. Esc cancela.|Clique sur un champ, puis appuie sur les touches avec Ctrl ou Alt. Échap annule.|Clicca un campo, poi premi i tasti insieme a Ctrl o Alt. Esc annulla.|Clica num campo e prime as teclas com Ctrl ou Alt. Esc cancela.|Bir alana tıkla, sonra tuşlara Ctrl veya Alt ile bas. Esc iptal eder.|Kliknij pole i naciśnij klawisze razem z Ctrl lub Alt. Esc anuluje.|Нажмите на поле, затем клавиши вместе с Ctrl или Alt. Esc — отмена.|Klik op een veld en druk de toetsen samen met Ctrl of Alt in. Esc annuleert.
Invisible in recordings|In Aufnahmen unsichtbar|Invisible en grabaciones|Invisible dans les enregistrements|Invisibile nelle registrazioni|Invisível em gravações|Kayıtlarda görünmez|Niewidoczna w nagraniach|Не видно на записях|Onzichtbaar in opnames
Screenshots, streams and screen sharing do not show the island|Screenshots, Streams und Bildschirmfreigabe zeigen die Insel nicht|La isla no sale en capturas, directos ni pantalla compartida|L’île n’apparaît pas sur les captures, streams et partages d’écran|L’isola non appare in screenshot, stream e condivisioni|A ilha não aparece em capturas, streams nem partilhas de ecrã|Ekran görüntüsü, yayın ve ekran paylaşımında ada görünmez|Zrzuty, transmisje i udostępnianie nie pokazują wyspy|Остров не виден на снимках, стримах и при показе экрана|Screenshots, streams en schermdeling tonen het eiland niet
Update|Update|Actualización|Mise à jour|Aggiornamento|Atualização|Güncelleme|Aktualizacja|Обновление|Update
Backup|Sicherung|Copia de seguridad|Sauvegarde|Backup|Cópia de segurança|Yedek|Kopia zapasowa|Резервная копия|Back-up
Export settings|Einstellungen sichern|Exportar ajustes|Exporter les réglages|Esporta impostazioni|Exportar definições|Ayarları dışa aktar|Eksportuj ustawienia|Экспорт настроек|Instellingen exporteren
Writes all settings into a file|Schreibt alle Einstellungen in eine Datei|Guarda todos los ajustes en un archivo|Enregistre tous les réglages dans un fichier|Salva tutte le impostazioni in un file|Grava todas as definições num ficheiro|Tüm ayarları bir dosyaya yazar|Zapisuje wszystkie ustawienia do pliku|Записывает все настройки в файл|Zet alle instellingen in een bestand
Import settings|Einstellungen laden|Importar ajustes|Importer des réglages|Importa impostazioni|Importar definições|Ayarları içe aktar|Importuj ustawienia|Импорт настроек|Instellingen importeren
Reads a saved file|Liest eine gesicherte Datei ein|Lee un archivo guardado|Lit un fichier enregistré|Legge un file salvato|Lê um ficheiro guardado|Kaydedilmiş bir dosyayı okur|Wczytuje zapisany plik|Читает сохранённый файл|Leest een opgeslagen bestand
Load|Laden|Cargar|Charger|Carica|Carregar|Yükle|Wczytaj|Загрузить|Laden
Notes, calendar and clipboard are not part of it.|Notizen, Kalender und Zwischenablage sind nicht dabei.|Las notas, el calendario y el portapapeles no se incluyen.|Les notes, le calendrier et le presse-papiers n’en font pas partie.|Note, calendario e appunti non sono inclusi.|Notas, calendário e área de transferência não estão incluídos.|Notlar, takvim ve pano buna dahil değil.|Notatki, kalendarz i schowek nie są uwzględnione.|Заметки, календарь и буфер обмена не входят.|Notities, agenda en klembord horen er niet bij.
Restart the island|Insel neu starten|Reiniciar la isla|Redémarrer l’île|Riavvia l’isola|Reiniciar a ilha|Adayı yeniden başlat|Uruchom wyspę ponownie|Перезапустить остров|Eiland herstarten
If something hangs|Wenn etwas hängt|Si algo se queda colgado|Si quelque chose bloque|Se qualcosa si blocca|Se algo encravar|Bir şey takılırsa|Gdy coś się zawiesi|Если что-то зависло|Als iets blijft hangen
Restart|Neu starten|Reiniciar|Redémarrer|Riavvia|Reiniciar|Yeniden başlat|Uruchom ponownie|Перезапустить|Herstarten
Quit the island|Insel beenden|Cerrar la isla|Quitter l’île|Chiudi l’isola|Sair da ilha|Adayı kapat|Zamknij wyspę|Закрыть остров|Eiland afsluiten
Space|Leertaste|Espacio|Espace|Spazio|Espaço|Boşluk|Spacja|Пробел|Spatie
Shift|Umschalt|Mayús|Maj|Maiusc|Shift|Shift|Shift|Shift|Shift
While a browser is in front|Während ein Browser vorne ist|Mientras hay un navegador delante|Quand un navigateur est au premier plan|Quando un browser è in primo piano|Enquanto um navegador está à frente|Öndeyken bir tarayıcı varsa|Gdy na wierzchu jest przeglądarka|Пока браузер на переднем плане|Terwijl een browser vooraan staat
Behavior in the browser|Verhalten im Browser|Comportamiento en el navegador|Comportement dans le navigateur|Comportamento nel browser|Comportamento no navegador|Tarayıcıdaki davranış|Zachowanie w przeglądarce|Поведение в браузере|Gedrag in de browser
Avoid mouse|Maus ausweichen|Esquivar el ratón|Éviter la souris|Evita il mouse|Fugir do rato|Fareden kaç|Unikaj myszy|Уходить от мыши|Muis ontwijken
Stay faded|Nur blass|Solo atenuada|Rester estompée|Solo sbiadita|Só esbatida|Yalnız soluk|Tylko wyblakła|Только бледный|Alleen vaag
Disappear|Verschwinden|Desaparecer|Disparaître|Scomparire|Desaparecer|Kaybol|Znikaj|Исчезать|Verdwijnen
Visibility when faded|Sichtbarkeit wenn blass|Visibilidad atenuada|Visibilité estompée|Visibilità da sbiadita|Visibilidade esbatida|Soluk görünürlük|Widoczność po wyblaknięciu|Видимость в бледном режиме|Zichtbaarheid wanneer vaag
`.trim().split('\n').map(r => r.split('|'));

  // Keys that are only part of a longer text ("Today: 5 min")
  const PARTS = ['You have been sitting for', 'minutes at the PC. Stand up for a moment!', 'Version', 'Display', 'Today:', 'Last 7 days:', 'Countdown to', 'days', 'Copied:', 'Color in',
    'Points', '· Best', 'Game over:', 'ms · again', '· Round', 'Reminder ·', '“ – search the web', 'of 12 selected', 'copied', 'Downloading', 'is ready', 'h', 'd', 'of', 'cores', 'Feels like', 'Humidity', 'Wind',
    '– new settings, profiles and shortcuts', 'Tap up to 12 ·', 'Style'];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // 'auto' follows the system language
  const resolve = (lang, system) => LANGS[lang] ? lang : LANGS[(system || '').slice(0, 2)] ? system.slice(0, 2) : 'en';

  function translator(code) {
    const col = Object.keys(LANGS).indexOf(code);
    if (col <= 0) return s => s;
    const dict = new Map(ROWS.map(r => [r[0], r[col]]));
    const parts = PARTS.filter(k => dict.has(k)).map(k => [new RegExp(`(^|[\\d\\s„“(])${esc(k)}(?=$|[\\s\\d:!)])`), dict.get(k)]);
    const one = m => {
      if (dict.has(m)) return dict.get(m);
      if (m.includes(' · ')) return m.split(' · ').map(one).join(' · ');
      return parts.reduce((s, [re, v]) => s.replace(re, (x, before) => before + v), m);
    };
    return s => { const str = String(s), m = str.trim(); return m ? str.replace(m, () => one(m)) : str; };
  }

  const I18N = { LANGS, LOCALES, resolve, translator };
  if (typeof module !== 'undefined' && module.exports) { module.exports = I18N; return; }

  // In the windows: translate every text and tooltip as it appears
  const code = window.api?.lang || 'en';
  const T = window.T = translator(code);
  window.LOCALE = LOCALES[code];
  window.DEC = (1.5).toLocaleString(LOCALES[code])[1];
  window.LANGS = LANGS;
  document.documentElement.lang = code;
  if (code === 'en') return;
  const USER = document.getElementById('side') ? 'script,style,textarea' : 'script,style,textarea,#title,#artist,#htitle,#hartist,#mtitle,#mbody,#nbbody,#pk-title,#pk-artist,#btitle,#cnote,#clips,#todolist,#remlist,#shelflist,#snlist,#histlist,#lyrics,.ly';
  const done = new WeakMap();
  const text = n => {
    if (done.get(n) === n.nodeValue || n.parentElement?.closest(USER)) return;
    const v = T(n.nodeValue); done.set(n, v);
    if (v !== n.nodeValue) n.nodeValue = v;
  };
  const attrs = el => {
    for (const a of ['title', 'placeholder']) {
      const old = el.getAttribute(a), v = old && T(old);
      if (v !== old && v) el.setAttribute(a, v);
    }
  };
  const walk = n => {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1) return;
    attrs(n);
    for (const el of n.querySelectorAll('[title],[placeholder]')) attrs(el);
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) text(w.currentNode);
  };
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') text(m.target);
      else attrs(m.target);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
  walk(document.documentElement);
})();
