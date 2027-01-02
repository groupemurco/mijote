package ca.mijote.mobile;
import android.app.Activity;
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
 WebView make(boolean isShop){
 WebView w=new WebView(this);
 WebSettings s=w.getSettings();
 s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
 
 w.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
 return r.isForMainFrame()&&!r.getUrl().toString().startsWith(isShop?site:home);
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
 try{Object o=new JSONTokener(value).nextValue();if(o instanceof String)open((String)o);}catch(Exception ignored){}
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
 menu=make(false);menu.loadUrl(home+"?mobile=15");
 }
}

