import { Component, OnDestroy, OnInit, ViewEncapsulation, isDevMode, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';

import {
  DEFAULT_TOOLBAR,
  Editor,
  NgxEditorComponent,
  NgxEditorFloatingMenuComponent,
  NgxEditorMenuComponent,
  Toolbar,
  Validators,
} from 'ngx-editor';

import { AppCustomMenuComponent } from './components/custom-menu/custom-menu.component';
import jsonDoc from './doc';
import nodeViews from './nodeviews';
import schema from './schema';

@Component({
  selector: 'app-editor',
  templateUrl: 'editor.component.html',
  styleUrls: ['editor.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgxEditorComponent,
    NgxEditorMenuComponent,
    NgxEditorFloatingMenuComponent,
    AppCustomMenuComponent,
  ],
})
export class EditorComponent implements OnInit, OnDestroy {
  isDevMode = isDevMode();
  editordoc = jsonDoc;
  editor: Editor;
  toolbar: Toolbar = [
    ...DEFAULT_TOOLBAR,
    [{
      line_height: [
        'line_height_1',
        'line_height_1_15',
        'line_height_1_5',
        'line_height_2',
        'line_height_2_5',
        'line_height_3',
        'space_before',
        'space_after',
      ],
    }],
  ];

  form = new FormGroup({
    editorContent: new FormControl({ value: jsonDoc, disabled: false }, Validators.required(schema)),
  });

  get doc(): AbstractControl {
    return this.form.get('editorContent');
  }

  toggleDisabled(): void {
    if (this.doc.disabled) {
      this.doc.enable();
    } else {
      this.doc.disable();
    }
  }

  ngOnInit(): void {
    this.editor = new Editor({
      schema,
      nodeViews,
      history: true,
      keyboardShortcuts: true,
      inputRules: true,
      attributes: { enterkeyhint: 'enter' },
      features: {
        linkOnPaste: true,
        resizeImage: true,
      },
    });
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }
}
