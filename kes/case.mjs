// Each verified statement is rendered and evaluated from the same record.
// Indices are local to a category, left-to-right as displayed.
export const people = [
  {name:'Apit',age:23,job:'Penghantar makanan',role:'Anak saudara Pak Din',art:'apit',
   detail:'Mulut laju, mata asyik jeling telefon. Pak Din nak tarik balik motor yang dia pinjam buat kerja.'},
  {name:'Lina',age:36,job:'Kerani akaun',role:'Anak sulung Pak Din',art:'lina',
   detail:'Cakap sepatah-sepatah. Ayah dia baru minta buku akaun asal. Ada duit kedai yang tak cukup.'},
  {name:'Ravi',age:53,job:'Tukang masak',role:'Rakan kongsi Pak Din',art:'ravi',
   detail:'Selalu tenang. Tapi petang tadi satu kedai dengar dia tengking Pak Din pasal bahagian untung dia.'}
]
export const names=people.map(p=>p.name)
export const places=['Kiri','Tengah','Kanan'], jugs=['Merah','Biru','Kuning']
export const file={
  id:'teh-1',title:'Teh Tarik Terakhir',date:'17 Ogos 2024',town:'SS 2, Petaling Jaya',
  brief:'Minit ke-93. Satu kedai mamak bangun jerit “GOL!” Pak Din je yang tak bangun. Tadi dia jadi juri pertandingan teh tarik. Tiga peserta, tiga gelas. Semua dia rasa. Sekarang dia dah tak bernyawa. Dalam riuh satu kedai tu, siapa yang sempat racun dia?',
  rules:'Tiga meja sebaris, ikut pandangan kamera. Seorang satu meja, satu jag dan satu gelas. Setiap jag lain warna. Warna tag ikut warna jag. Tak ada yang bertukar. Polis dah semak rakaman. Tak ada orang lain sentuh teh tu lepas dibancuh. Orang yang bancuh teh beracun tu memang sengaja buat. Seorang saja yang buat.',
  culprit:1, motive:'Lina nak sorok duit kedai yang dia ambil untuk bayar hutang.',
  expected:[1,2,2]
}
export function evidence(otai=false){
  return [
    {at:'02:25',title:'Laporan makmal',kind:'report',source:'Unit toksikologi',link:0,
     intro:'Sampel diambil jam 2.25 pagi. Nombor gelas ikut giliran dia rasa.',rule:['sample',1]},
    {at:'02:12',title:'Slip giliran',kind:'slip',source:'Kedai Din • SS 2',link:0,
     intro:'Salinan mesin kaunter. Rakaman sahkan gelas sampai ikut giliran ni.',rule:['order',[1,2,0]]},
    {at:'02:09',title:'Foto dua jag',kind:'print',image:'jag',source:'Kamera penganjur',link:1,
     intro:'Foto ni dah dipotong. Tak nampak hujung meja. Gambar tak terbalik.',rule:['adjacent',0,1]},
    {at:'02:08',title:otai?'Dua catatan':'Nota urus setia',kind:'memo',source:'Semakan meja',link:1,
     intro:otai?'Dua orang tulis dari ingatan. Polis dah semak. Tepat SATU ayat betul.':'Nota masa periksa jag di meja masing-masing. Penganjur dah semak balik.',
     rule:otai?['xor',['jugAt',1,0],['notAt',2,0]]:['notAt',2,0]},
    {at:'02:03',title:'CCTV kedai',kind:'cctv',image:'meja',source:'Kamera 03',link:2,
     intro:'Peserta mula pasang telefon di meja sendiri. Apit pakai jersi kuning. Meja dia kekal sampai habis.',rule:['personAt',0,1]},
    {at:'02:06',title:'Video asal Apit',kind:'print',image:'tag',source:'Rakaman telefon',link:2,
     intro:'Polis dah sahkan video ni. Setiap orang cabut satu tag saja. Tak boleh letak balik.',rule:['remaining',2,2]}
  ]
}
export const hints=[
  'Gelas nombor berapa yang ada racun? Cari nombor tu pada slip giliran. Itulah meja yang kau cari.',
  'Dua jag dalam foto mesti bersebelahan. Cuba letak pasangan tu di kiri dan tengah, lepas tu di tengah dan kanan. Mana satu kena dengan nota?',
  'Jangan percaya cakap Apit bulat-bulat. Tunjuk CCTV kat dia. Tengok tag apa yang Ravi tinggalkan.',
  'Dah tahu meja Apit? Potong meja tu daripada pilihan dua orang lagi. Sekarang semak siapa yang tak mungkin guna jag kuning.'
]
export const ending=[
  ['tuang','02:10','Sebelum wisel','Lina bancuh teh di sebelah kanan. Dia sengaja masukkan racun dalam bancuhan jag kuning. Yang lain sibuk nak bagi buih naik cantik.'],
  ['rasa','02:15','Satu teguk lagi','Pak Din rasa teh Apit dulu, kemudian teh Lina, akhir sekali teh Ravi. Dia sempat angkat ibu jari ke arah anak dia.'],
  ['cover','02:17','Gol minit ke-93','Bola masuk. Semua orang pandang TV. Bila sorakan reda, Ravi dengar sudu jatuh. Dialah yang mula-mula panggil ambulans.'],
  ['kedai','07:30','Buku hijau','Lina mengaku. '+file.motive+' Dia ingat pagi ni ayah nak buat laporan polis. Terselit dalam buku tu, sekeping nota tulisan Pak Din. “Lina, lepas Subuh kita kira sama-sama. Ayah ada.”']
]
