---
layout: archive
title: "Sitemap"
permalink: /sitemap/
author_profile: false
---
{% include base_path %}
<p><a href="{{ base_path }}/sitemap.xml">XML Sitemap ↗</a></p>
<h2>Pages</h2>
<ul class="site-list">{% for item in site.pages %}{% if item.title and item.url %}<li><a href="{{ base_path }}{{ item.url }}">{{ item.title | escape }}</a></li>{% endif %}{% endfor %}</ul>
{% for collection in site.collections %}
{% if collection.output and collection.label != 'posts' %}
<h2>{{ collection.label | capitalize }}</h2>
<ul class="site-list">{% assign items = collection.docs | reverse %}{% for item in items %}<li><a href="{{ base_path }}{{ item.url }}">{{ item.title | escape }}</a></li>{% endfor %}</ul>
{% endif %}
{% endfor %}
<h2>Posts</h2>
<ul class="site-list">{% for item in site.posts %}<li><a href="{{ base_path }}{{ item.url }}">{{ item.title | escape }}</a></li>{% endfor %}</ul>
