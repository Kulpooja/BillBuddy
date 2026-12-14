// Anonymous product analytics (Mixpanel). Only counts, amounts and screen names are sent:
// never names, trip names, trip codes or web addresses. Nothing loads when it is switched off.
(function () {
  var KEY = "split-with-friends.usage", ready = false;

  function allowed() {
    try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return false; }
  }

  // Mixpanel's official loader, unchanged. It fetches their library.
  function snippet() {
(function(e,c){if(!c.__SV){var l,h;window.mixpanel=c;c._i=[];c.init=function(q,r,f){function t(d,a){var g=a.split(".");2==g.length&&(d=d[g[0]],a=g[1]);d[a]=function(){d.push([a].concat(Array.prototype.slice.call(arguments,0)))}}var b=c;"undefined"!==typeof f?b=c[f]=[]:f="mixpanel";b.people=b.people||[];b.toString=function(d){var a="mixpanel";"mixpanel"!==f&&(a+="."+f);d||(a+=" (stub)");return a};b.people.toString=function(){return b.toString(1)+".people (stub)"};l="disable time_event track track_pageview track_links track_forms track_with_groups add_group set_group remove_group register register_once alias unregister identify name_tag set_config reset opt_in_tracking opt_out_tracking object_to_tracking has_opted_in_tracking has_opted_out_tracking clear_opt_in_out_tracking start_batch_senders start_session_recording stop_session_recording people.set people.set_once people.unset people.increment people.append people.union people.track_charge people.clear_charges people.delete_user people.remove".split(" ");
for(h=0;h<l.length;h++)t(b,l[h]);var n="set set_once union unset remove delete".split(" ");b.get_group=function(){function d(p){a[p]=function(){b.push([g,[p].concat(Array.prototype.slice.call(arguments,0))])}}for(var a={},g=["get_group"].concat(Array.prototype.slice.call(arguments,0)),m=0;m<n.length;m++)d(n[m]);return a};c._i.push([q,r,f])};c.__SV=1.2;var k=e.createElement("script");k.type="text/javascript";k.async=!0;k.src="undefined"!==typeof MIXPANEL_CUSTOM_LIB_URL?MIXPANEL_CUSTOM_LIB_URL:"file:"===
e.location.protocol&&"//cdn.mxpnl.com/libs/mixpanel-2-latest.min.js".match(/^\/\//)?"https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js":"//cdn.mxpnl.com/libs/mixpanel-2-latest.min.js";e=e.getElementsByTagName("script")[0];e.parentNode.insertBefore(k,e)}})(document,window.mixpanel||[]);
  }

  function start() {
    var config = window.CONFIG || {};
    if (ready) return true;
    if (!config.mixpanelToken || !allowed()) return false;
    snippet();
    // These would carry the page address, which contains the trip code.
    var hidden = ["$current_url", "$referrer", "$referring_domain", "$initial_referrer", "$initial_referring_domain",
      "current_url_path", "current_url_search", "current_domain", "current_page_title", "$search_engine", "mp_keyword"];
    var options = {
      persistence: "localStorage", autocapture: false, track_pageview: false, record_sessions_percent: 0,
      track_marketing: false, save_referrer: false, store_google: false, ip: false, batch_requests: false,
      property_blacklist: hidden, property_blocklist: hidden
    };
    if (config.mixpanelHost) options.api_host = config.mixpanelHost;
    window.mixpanel.init(config.mixpanelToken, options);
    window.mixpanel.clear_opt_in_out_tracking();
    window.mixpanel.identify(window.Store.device());
    ready = true;
    return true;
  }

  window.Track = {
    allowed: allowed,
    start: start,
    event: function (name, props) {
      if (allowed() && start()) window.mixpanel.track(name, props || {});
    },
    setAllowed: function (on) {
      try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { return; }
      if (!ready) { start(); return; }
      if (on) { window.mixpanel.clear_opt_in_out_tracking(); window.mixpanel.identify(window.Store.device()); }
      else window.mixpanel.opt_out_tracking({ delete_user: false });
    },
    // A new device id: start a new anonymous person.
    reset: function () {
      if (!ready || !allowed()) return;
      window.mixpanel.reset();
      window.mixpanel.identify(window.Store.device());
    }
  };
})();
