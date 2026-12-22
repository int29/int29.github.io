require 'json'
require 'cgi'
require 'rouge'

module Journal
  class NotebookFile < Jekyll::StaticFile
    def destination(dest)
      File.join(dest, 'notebooks', name)
    end
  end

  class Notebooks < Jekyll::Generator
    priority :high

    def generate(site)
      files = {}
      site.posts.docs.each do |post|
        name = post.data['notebook']
        next unless name && !post.data['hidden']
        raise 'Use a plain .ipynb filename under _notebooks' unless name.match?(/\A[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\.ipynb\z/)
        file = NotebookFile.new(site, site.source, '_notebooks', name)
        unless files[name]
          site.static_files << file
          files[name] = true
        end
        book = JSON.parse(File.read(file.path))
        raise "Expected nbformat 4: #{name}" unless book['nbformat'] == 4
        language = book.dig('metadata','kernelspec','language') || book.dig('metadata','language_info','name') || 'python'
        lexer = Rouge::Lexer.find(language) || Rouge::Lexers::PlainText
        formatter = Rouge::Formatters::HTML.new
        post.data['layout'] = 'notebook'
        post.data['kernel'] = book.dig('metadata','kernelspec','display_name') || language
        post.data['cells'] = book.fetch('cells').map do |cell|
          source = Array(cell['source']).join
          case cell['cell_type']
          when 'code'
            {'code'=>formatter.format(lexer.lex(source)), 'count'=>cell['execution_count'],
             'outputs'=>cell.fetch('outputs', []).map { |o| output(o) }}
          when 'markdown'
            {'markdown'=>source}
          else
            {'raw'=>source}
          end
        end
      end
    end

    # Never insert saved HTML or JavaScript into the document. Rebuild pandas
    # tables from text only, and use text/plain for other rich representations.
    def output(out)
      data = out.fetch('data', {})
      caption = out.dig('metadata','description')
      if data['image/png'] || data['image/jpeg']
        type = data['image/png'] ? 'image/png' : 'image/jpeg'
        return {'image'=>"data:#{type};base64,#{Array(data[type]).join.delete(" \r\n")}", 'caption'=>caption}
      end
      if data['text/html']
        table = Array(data['text/html']).join[/<table\b[^>]*>.*?<\/table>/mi]
        if table
          rows = table.scan(/<tr\b[^>]*>(.*?)<\/tr>/mi).map do |row|
            row.first.scan(/<t[dh]\b[^>]*>(.*?)<\/t[dh]>/mi).map { |v| CGI.unescapeHTML(v.first.gsub(/<[^>]*>/m, '').strip) }
          end
          return {'headers'=>rows.shift,'rows'=>rows} if rows.size > 1
        end
      end
      if data['application/vnd.plotly.v1+json']
        plot = data['application/vnd.plotly.v1+json']
        return {'plot'=>JSON.generate(plot), 'caption'=>caption, 'text'=>Array(data['text/plain']).join}
      end
      text = out['traceback']&.join("\n") || Array(out['text'] || data['text/plain'] || out['evalue'] || '저장된 출력을 표시할 수 없습니다.').join
      {'text'=>text.gsub(/\e\[[0-9;]*m/, ''), 'alert'=>out['output_type']=='error' || out['name']=='stderr'}
    end
  end
end
