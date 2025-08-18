/*
** Read about this code at http://shutdownhook.com
** MIT license details at https://github.com/seanno/shutdownhook/blob/main/LICENSE
*/

package com.shutdownhook.witter;

import java.io.Closeable;
import java.nio.charset.StandardCharsets;
import java.time.Instant;;
import java.time.ZonedDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

import com.google.gson.Gson;

import com.shutdownhook.toolbox.Easy;
import com.shutdownhook.toolbox.WebServer;
import com.shutdownhook.toolbox.WebRequests;
import com.shutdownhook.toolbox.WebServer.Request;
import com.shutdownhook.toolbox.WebServer.Response;

public class Server implements Closeable
{
	// +----------------+
	// | Config & Setup |
	// +----------------+

	public static class Config
	{
		public Config() {
			
			this.WebServer = new WebServer.Config();
			this.LoggingConfigPath = "@logging.properties";
			this.ClientSiteZip = "@clientSite.zip";

			this.ProxyUrl = "/proxy";

			this.ProxyUrls = new HashMap<String,String>();
			this.TimeZone = "PST8PDT";
			
			this.WebRequests = new WebRequests.Config();
		}
		
		public static Config fromJson(String json) {
			return(new Gson().fromJson(json, Config.class));
		}

		public WebServer.Config WebServer;
		public String LoggingConfigPath;

		public String ClientSiteZip;

		public Map<String,String> ProxyUrls;
			
		public String ProxyUrl = "/proxy";

		public String TimeZone;

		public WebRequests.Config WebRequests;
	}

	public static class ProxyEntry
	{
		public ProxyEntry(String tag, String url) {	this.Tag = tag; this.Url = url; }
		public String Tag;
		public String Url;
	}
	
	public Server(Config cfg) throws Exception {
		
		this.cfg = cfg;

		this.requests = new WebRequests(cfg.WebRequests);
		
		if (cfg.WebServer.StaticPagesDirectory == null) {
			this.cfg.WebServer.StaticPagesZip = cfg.ClientSiteZip;
			this.cfg.WebServer.StaticPagesRouteHtmlWithoutExtension = false;
		}
		
		server = WebServer.create(cfg.WebServer);

		registerProxy();
	}

	// +----------------+
	// | Server Control |
	// +----------------+

	public void start() { server.start(); }
	public void runSync() throws Exception { server.runSync(); }
	public void close() { server.close(); requests.close(); }

	// +---------------+
	// | registerProxy |
	// +---------------+

	private void registerProxy() throws Exception {

		server.registerHandler(cfg.ProxyUrl, new WebServer.Handler() {
			public void handle(Request request, Response response) throws Exception {

				String tag = request.QueryParams.get("tag");
				if (Easy.nullOrEmpty(tag)) return;

				String url = cfg.ProxyUrls.get(tag);
				if (Easy.nullOrEmpty(url)) return;

				WebRequests.Response reqResponse = requests.fetch(subProxyTokens(url));

				response.Status = reqResponse.Status;
				
				if (reqResponse.successful()) {
					response.Body = reqResponse.Body;
					response.ContentType = "text/plain";

					List<String> ct = reqResponse.Headers.get("Content-Type");
					if (ct != null && ct.size() > 0) {
						response.ContentType = ct.get(0);
					}
				}
			}
		});
	}

	// +----------------+
	// | subProxyTokens |
	// +----------------+

	// these tokens are dumb, but at least it gives us a semi-reusable place
	// to take are of dynamic stuff when we have to.

	private final static String TOKEN_TODAY = "{YYYYMMDD-TODAY}";
	private final static String TOKEN_2DAYS = "{YYYYMMDD-2DAYS}";
	private final static String TOKEN_TEMPEST = "{ENV_TEMPEST_TOKEN}";
	
	private String subProxyTokens(String input) {

		String output = input;

		ZonedDateTime zdtNow = Instant.now().atZone(ZoneId.of(cfg.TimeZone));
		DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyyMMdd");

		if (output.indexOf(TOKEN_TODAY) != -1) {
			output = output.replace(TOKEN_TODAY, zdtNow.format(dtf));
		}

		if (output.indexOf(TOKEN_2DAYS) != -1) {
			output = output.replace(TOKEN_2DAYS, zdtNow.plusDays(2).format(dtf));
		}

		if (output.indexOf(TOKEN_TEMPEST) != -1) {
			output = output.replace(TOKEN_TEMPEST, System.getenv("TEMPEST_TOKEN"));
		}
		
		return(output);
	}

	// +---------+
	// | Members |
	// +---------+

	private Config cfg;
	private WebServer server;
	private WebRequests requests;

	private final static Logger log = Logger.getLogger(Server.class.getName());
}
