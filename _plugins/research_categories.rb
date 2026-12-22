module Journal
  class ResearchCategories < Jekyll::Generator
    def generate(site)
      @site = site
      config = site.config
      urls = config.fetch('category_urls').dup
      labels = config.fetch('category_labels')
      presets = config.fetch('navbar_list')
      articles = site.posts.docs.select { |p| p.data['section_key'] == 'blog' && !p.data['hidden'] }
      config['research_count'] = articles.size
      categories = Hash.new { |hash, key| hash[key] = [] }
      articles.each do |post|
        post.data['categories'].uniq.each { |key| categories[key] << post }
      end
      config['research_fields'] = (urls.keys | categories.keys).filter_map do |key|
        next unless categories.key?(key)

        title = labels.fetch(key, key)
        urls[key] ||= archive(key, title)
        preset = presets.find { |field| field['category'] == key }
        children = Array(preset && preset['children'])
        counts = categories[key].map { |p| p.data['kind'] }.compact.tally
        types = (children.map { |child| child['kind'] } | counts.keys).filter_map do |kind|
          next unless counts.key?(kind)

          child = children.find { |item| item['kind'] == kind }
          unless child
            label = {'concept'=>'핵심 개념', 'paper'=>'논문 리뷰', 'practice'=>'실습'}.fetch(kind, kind)
            child = {'title'=>label, 'url'=>archive(key, "#{title} · #{label}", kind)}
          end
          child.merge('kind'=>kind, 'count'=>counts[kind])
        end
        {'category'=>key, 'title'=>title, 'url'=>urls[key], 'count'=>categories[key].size, 'children'=>types}
      end
      config['category_urls'] = urls
    end

    private

    def archive(key, title, kind = nil)
      parts = [key, kind].compact.map { |value| value.to_s.unpack1('H*') }
      path = "posts/category/#{parts.join('/')}"
      page = Jekyll::PageWithoutAFile.new(@site, @site.source, path, 'index.html')
      page.data.merge!('layout'=>'categories', 'category'=>key, 'title'=>title, 'kind'=>kind)
      @site.pages << page
      "/#{path}/"
    end
  end
end
