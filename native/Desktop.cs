using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
class Boot {
 public static byte[] Read(string key){using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(key)){if(s==null)return null;using(var b=new MemoryStream()){s.CopyTo(b);return b.ToArray();}}}
 public static string Text(string key){return System.Text.Encoding.UTF8.GetString(Read(key)).TrimStart('\uFEFF');}
 [STAThread]static void Main(){
 AppDomain.CurrentDomain.AssemblyResolve+=(o,e)=>{string n=new AssemblyName(e.Name).Name;if(n!="Microsoft.Web.WebView2.Core"&&n!="Microsoft.Web.WebView2.WinForms")return null;return Assembly.Load(Read(n));};
 Application.EnableVisualStyles();Application.Run(new Mijote());
 }
}
class Mijote:Form{
 const string site="https://www.instacart.ca/",home="https://groupemurco.github.io/mijote/";
 WebView2 app,shop,connected;
 Button toggle=new Button();
 Timer timer=new Timer();
 CoreWebView2Environment env;
 JavaScriptSerializer json=new JavaScriptSerializer();
 string initial;
 bool running;
 public Mijote(){
 Width=1130;Height=850;Text="Mijoté 1.5";
 toggle.Text="Connexion Instacart";toggle.Dock=DockStyle.Top;toggle.Height=44;toggle.Enabled=false;toggle.FlatStyle=FlatStyle.Flat;toggle.BackColor=System.Drawing.Color.FromArgb(22,71,50);toggle.ForeColor=System.Drawing.Color.White;
 Controls.Add(toggle);toggle.Click+=async(o,e)=>{if(shop==null)await Open(null);else Back();};
 Shown+=async(o,e)=>{
 try{
 var path=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Mijote","13");
 Directory.CreateDirectory(path);string dll=Path.Combine(path,"WebView2Loader.dll");if(!File.Exists(dll)||!System.Linq.Enumerable.SequenceEqual(File.ReadAllBytes(dll),Boot.Read("loader")))File.WriteAllBytes(dll,Boot.Read("loader"));
 CoreWebView2Environment.SetLoaderDllFolderPath(path);
 env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(path,"Profile"),null);
 app=Make();await Init(app,false);app.CoreWebView2.Navigate(home+"?mobile=15");toggle.Enabled=true;
 timer.Interval=450;timer.Tick+=async(a,b)=>{
 if(shop!=null||running||!app.CoreWebView2.Source.StartsWith(home))return;
 running=true;
 try{
 var result=await app.ExecuteScriptAsync("(function(){var j=window.mijoteRequest;window.mijoteRequest=null;return j||null})()");
 if(result!="null")await Open(json.Deserialize<string>(result));
 }catch(Exception ex){MessageBox.Show(ex.Message);Back();}
 finally{running=false;}
 };timer.Start();
 }catch(Exception ex){MessageBox.Show("Microsoft Edge WebView2 requis. "+ex.Message);}
 };
 }
 WebView2 Make(){var w=new WebView2();w.Dock=DockStyle.Fill;Controls.Add(w);w.BringToFront();return w;}
 async System.Threading.Tasks.Task Init(WebView2 w,bool isShop){
 await w.EnsureCoreWebView2Async(env);
 var core=w.CoreWebView2;
 core.NewWindowRequested+=(o,e)=>{e.Handled=true;if(isShop&&e.IsUserInitiated)BeginInvoke(new Action(()=>MessageBox.Show(this,"Cette fenêtre externe ne peut pas s’ouvrir dans Mijoté. Pour accéder à ton compte, choisis Se connecter, puis utilise ton courriel ou ton téléphone directement dans Instacart.","Mijoté · Instacart")));};
 core.NavigationStarting+=(o,e)=>{if(!e.Uri.StartsWith(isShop?site:home,StringComparison.Ordinal))e.Cancel=true;};
 core.NavigationCompleted+=async(o,e)=>{
 if(!e.IsSuccess||w.IsDisposed)return;
 try{
 if(!isShop&&core.Source.StartsWith(home))await w.ExecuteScriptAsync(Boot.Text("home"));
 if(isShop&&w==shop&&core.Source.StartsWith(site)){
 var js=Boot.Text("shop").Replace("INITIAL",initial??"null");initial=null;await w.ExecuteScriptAsync(js);
 }
 }catch(ObjectDisposedException){}
 };
 }
 async System.Threading.Tasks.Task Open(string data){
 if(shop!=null)return;
 string url=site+"store/";
 if(data!=null){
 var j=json.Deserialize<Request>(data);
 if(!System.Text.RegularExpressions.Regex.IsMatch(j.store,"^(iga-extra|iga-ca|metro|maxi|super-c|directory|walmart-canada)$"))return;
 url+=j.store=="directory"?"directory":j.store+"/storefront";
 initial=json.Serialize(j);
 }
 toggle.Enabled=false;app.Hide();shop=connected;connected=null;
 if(shop==null){shop=Make();await Init(shop,true);}else shop.Show();
 shop.CoreWebView2.Navigate(url);toggle.Text=data==null?"Retour à Mijoté après connexion":"Retour à Mijoté · Arrêter";toggle.Enabled=true;
 }
 void Back(){if(shop!=null){if(toggle.Text=="Retour à Mijoté après connexion"){connected=shop;shop.Hide();}else{Controls.Remove(shop);shop.Dispose();}shop=null;}initial=null;app.Show();toggle.Text="Connexion Instacart";toggle.Enabled=true;}
 public class Request { public string store{get;set;}public Item[] items{get;set;}public string[] done{get;set;}public long created{get;set;}}
 public class Item {public string name{get;set;}public string unit{get;set;}public double quantity{get;set;}}
}
