# Classify once, including posts whose subject (e.g. Kaggle) is also a blog topic.
Jekyll::Hooks.register :site, :post_read do |site|
  groups = Hash.new { |groups, key| groups[key] = [] }
  site.posts.docs.each do |post|
    data = post.data
    project = data['project_ref'] || data['project_id'] || data['project_title'] ||
              data['categories'].include?('Projects')
    data['section_key'] = project ? 'projects' : 'blog'
    data['series_key'] = data['project_ref'] || data['project_id'] || data['slug'] if project
    next if data['hidden']

    groups[data['series_key'] || :blog] << post
  end
  groups.each_value do |items|
    items.each_cons(2) do |older, newer|
      older.data['next_entry'] = {'url'=>newer.url, 'title'=>newer.data['title']}
      newer.data['previous_entry'] = {'url'=>older.url, 'title'=>older.data['title']}
    end
  end
end

# jekyll-paginate normally counts every visible post, even if Liquid hides it.
module Journal
  module BlogPagination
    def paginate(site, page)
      return super unless page.url == site.config['posts_path']

      posts = site.site_payload['site']['posts'].select { |p| !p['hidden'] && p['section_key'] == 'blog' }
      pager = Jekyll::Paginate::Pager
      count = pager.calculate_pages(posts, site.config.fetch('paginate').to_i)
      (1..count).each do |number|
        target = page
        if number > 1
          target = Jekyll::Page.new(site, site.source, page.dir, page.name)
          target.dir = pager.paginate_path(site, number)
          site.pages << target
        end
        target.pager = pager.new(site, number, posts, count)
      end
    end
  end
end

Jekyll::Paginate::Pagination.prepend(Journal::BlogPagination)
