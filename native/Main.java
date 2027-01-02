package ca.mijote.mobile;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.os.*;
import android.view.*;
import android.widget.*;
import android.webkit.*;
import android.net.Uri;
import org.json.*;
import java.io.*;
import java.util.*;
public class Main extends Activity {
 final String home="https://groupemurco.github.io/mijote/",site="https://www.instacart.ca/";
 LinearLayout layout;
 WebView menu,store,connected;
 boolean loginOnly;
 Button toggle;
 String initial=null,homeCode,shopCode;
 boolean foreground;
 String read(String file){
 try(Scanner sc=new Scanner(getAssets().open(file),"UTF-8")){return sc.useDelimiter("\\A").next();}
 catch(Exception e){throw new RuntimeException(e);}
 }

 void notice(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
 protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);receive(i);}
 void receive(Intent i){
 if(i==null||!Intent.ACTION_VIEW.equals(i.getAction()))return;
 Uri uri=i.getData();i.setData(null);
 if(store!=null){notice("Termine le transfert en cours avant d’ouvrir une autre liste.");return;}
 try{
 if(uri==null||!"mijote".equals(uri.getScheme())||!"panier".equals(uri.getHost())||!"/import".equals(uri.getPath())||uri.toString().length()>100000)throw new Exception();
 JSONArray raw=new JSONArray(uri.getQueryParameter("items")),items=new JSONArray();
 if(raw.length()<1||raw.length()>200)throw new Exception();
 HashSet<String> seen=new HashSet<>();
 StringBuilder preview=new StringBuilder();
 for(int n=0;n<raw.length();n++){
 JSONObject v=raw.getJSONObject(n);
 String name=v.getString("name").trim(),unit=v.getString("unit");
 double qty=v.getDouble("quantity");
 if(name.length()==0||name.length()>125||name.matches("(?s).*\\p{Cc}.*")||!seen.add(name.toLowerCase(Locale.ROOT))||!unit.matches("gram|milliliter|each|package")||!(qty>0&&qty<=50000))throw new Exception();
 items.put(new JSONObject().put("name",name).put("unit",unit).put("quantity",qty));
 preview.append("• ").append(name).append(" · ").append(JSONObject.numberToString(qty)).append(unit.equals("gram")?" g":unit.equals("milliliter")?" ml":unit.equals("package")?" paquet(s)":" un.").append("\n");
 }
 String[] labels={"IGA","IGA Extra","Super C","Maxi","Walmart","Metro","Autre épicerie"};
 String[] ids={"iga-ca","iga-extra","super-c","maxi","walmart-canada","metro","directory"};

 AlertDialog choices=new AlertDialog.Builder(this).setTitle("Ajouter "+items.length()+" articles chez…")
 .setItems(labels,(dialog,index)->{
 try{open(new JSONObject().put("store",ids[index]).put("items",items).put("created",System.currentTimeMillis()).toString());}
 catch(Exception ex){notice("Impossible d’ouvrir le panier.");}
 }).setNeutralButton("Voir la liste",null).setNegativeButton("Annuler",null).show();
 choices.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener(x->new AlertDialog.Builder(this).setTitle("Liste reçue · "+items.length()).setMessage(preview.toString()).setPositiveButton("Retour",null).show());
 }catch(Exception ex){notice("Liste invalide ou incomplète. Retourne dans Mijoté et réessaie.");}
 }
 WebView make(boolean isShop){
 WebView w=new WebView(this);
 WebSettings s=w.getSettings();
 s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
 
 w.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
 return r.isForMainFrame()&&!r.getUrl().toString().startsWith(isShop?site:home);
 }
 public void onPageCommitVisible(WebView v,String url){
 if(!isShop&&url.startsWith(home))v.evaluateJavascript(homeCode,null);
 }
 public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
 if(r.isForMainFrame())notice("Chargement impossible. Vérifie ta connexion Internet puis réessaie.");
 }
 public void onPageFinished(WebView v,String url){
 if(!url.equals(v.getUrl()))return;
 if(!isShop&&url.startsWith(home))v.evaluateJavascript(homeCode,null);
 if(isShop&&url.startsWith(site)&&store==v){
 String js=shopCode.replace("INITIAL",initial==null?"null":initial);
 initial=null;v.evaluateJavascript(js,null);
 }
 }
 });
 layout.addView(w,new LinearLayout.LayoutParams(-1,0,1));return w;
 }
 void closeShop(){
 if(store!=null){WebView v=store;store=null;CookieManager.getInstance().flush();if(loginOnly){connected=v;v.setVisibility(View.GONE);}else{layout.removeView(v);v.stopLoading();v.destroy();}}
 initial=null;menu.setVisibility(View.VISIBLE);toggle.setText("Connexion Instacart");
 }
 void open(String json){
 if(store!=null)return;
 String url=site+"store/";
 if(json!=null)try{
 JSONObject j=new JSONObject(json);String name=j.getString("store");
 if(!name.matches("iga-extra|iga-ca|walmart-canada|metro|maxi|super-c|directory"))return;
 url+=name.equals("directory")?"directory":name+"/storefront";
 initial=j.toString();
 }catch(Exception e){return;}
 menu.setVisibility(View.GONE);loginOnly=json==null;toggle.setText(loginOnly?"Retour après connexion":"Retour à Mijoté · Arrêter");store=connected==null?make(true):connected;connected=null;store.setVisibility(View.VISIBLE);store.loadUrl(url);
 }
 Runnable poll=new Runnable(){public void run(){
 if(!foreground)return;
 if(store==null&&menu.getUrl()!=null&&menu.getUrl().startsWith(home)){
 menu.evaluateJavascript("(function(){var j=window.mijoteRequest;window.mijoteRequest=null;return j||null})()",value->{
 try{Object o=new JSONTokener(value).nextValue();if(o instanceof String)open((String)o);}catch(Exception ignored){notice("Liste illisible. Réessaie depuis Épicerie.");}
 });
 }
 menu.postDelayed(this,450);
 }};
 protected void onResume(){super.onResume();foreground=true;menu.post(poll);}
 protected void onPause(){foreground=false;menu.removeCallbacks(poll);super.onPause();}
 public void onBackPressed(){if(store!=null)closeShop();else if(menu.canGoBack())menu.goBack();else super.onBackPressed();}
 public void onCreate(Bundle b){
 super.onCreate(b);layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);
 layout.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
 setContentView(layout);homeCode=read("home.js");shopCode=read("shop.js");
 toggle=new Button(this);toggle.setText("Connexion Instacart");toggle.setBackgroundColor(0xff164732);toggle.setTextColor(0xffffffff);
 layout.addView(toggle,new LinearLayout.LayoutParams(-1,-2));toggle.setOnClickListener(v->{if(store==null)open(null);else closeShop();});
 menu=make(false);menu.loadUrl(home+"?mobile=16");if(b==null)receive(getIntent());
 }
}

